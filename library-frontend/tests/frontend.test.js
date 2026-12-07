import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bookAction, bookPayload, circulationResult, restriction, dueStatus } from '../src/library.js'
import { api, http, errorText } from '../src/api.js'
import { AxiosError } from 'axios'

const book = { id: 45, availableCopies: 1 }
const none = { ...book, availableCopies: 0 }

test('Borrow and reserve are mutually exclusive', () => {
  assert.equal(bookAction(book, [], false).kind, 'borrow')
  assert.equal(bookAction(none, [], false).kind, 'reserve')
})
test('An active loan blocks both actions on its own title', () => {
  for (const item of [book, none]) assert.ok(bookAction(item, [{ bookId: 45 }], false).disabled)
})
test('Three loans block borrowing but still allow joining the queue', () => {
  const loans = [1, 2, 3].map((bookId) => ({ bookId }))
  assert.ok(bookAction(book, loans, false).disabled)
  assert.equal(bookAction(none, loans, false).disabled, false)
})
test('Debt and overdue dates independently restrict borrowing and reservations', () => {
  const now = Date.parse('2026-01-02T00:00:00Z')
  const loans = [{ dueAt: '2026-01-01T12:00:00Z' }]
  assert.equal(restriction([], 0, now), '')
  assert.equal(dueStatus(loans[0].dueAt, now), 'Overdue')
  for (const reason of [restriction(loans, 0, now), restriction([], 1, now)]) {
    for (const item of [book, none]) assert.ok(bookAction(item, [], reason).disabled)
  }
})
test('Different copy fields for creation and editing, preserving ISBN leading zeros', () => {
  const data = { title: ' Title ', author: 'Author', categoryId: '8', copies: '2', isbn: '00123' }
  const common = { title: 'Title', author: 'Author', isbn: '00123', categoryId: 8 }
  assert.deepEqual(bookPayload(data, false), { ...common, initialCopies: 2 })
  assert.deepEqual(bookPayload(data, true), { ...common, totalCopies: 2 })
})
test('HTTP 200 does not imply a successful loan', () => {
  assert.equal(circulationResult('کتاب با موفقیت امانت گرفته شد.').ok, true)
  assert.equal(circulationResult('کتاب با موفقیت بازگردانده شد.').ok, true)
  assert.equal(circulationResult('کتاب با موفقیت رزرو شد.').ok, true)
  for (const message of [
    'Maximum loan limit reached',
    'شما قبلاً این کتاب را رزرو کرده‌اید.',
    'کتاب موجود است و می‌توانید آن را امانت بگیرید.',
    'unexpected',
  ]) {
    const result = circulationResult(message)
    assert.equal(result.ok, false)
    assert.doesNotMatch(result.text, /[\u0600-\u06ff]/)
  }
})
test('Spring form login, CSRF reuse, CRUD endpoints and logout reset', async () => {
  const calls = []
  http.defaults.adapter = async (config) => {
    calls.push(config)
    const data =
      {
        '/api/auth/csrf': { headerName: 'X-CSRF-TOKEN', token: 'test-token' },
        '/api/auth/me': '09000000000',
        '/login': '09000000000',
        '/logout': '<html>Signed out</html>',
      }[config.url] ?? ''
    return { status: 200, headers: {}, config, data }
  }
  await api.register({ name: 'Test' })
  assert.equal((await api.login('09000000000', 'a+b&c')).phone, '09000000000')
  assert.equal(calls[2].data, 'username=09000000000&password=a%2Bb%26c')
  await api.books({ search: 'test', categoryId: 1, page: 0, size: 12, availableOnly: true })
  assert.equal(calls.at(-1).params.search, 'test')
  await api.create({})
  await api.edit(45, {})
  await api.remove(45)
  await api.borrow(45)
  await api.return(13)
  await api.reserve(45)
  await api.pay()
  await api.logout()
  assert.deepEqual(
    calls.slice(5).map((c) => c.method + ' ' + c.url),
    [
      'post /api/books',
      'put /api/books/45',
      'delete /api/books/45',
      'post /api/loans/45',
      'post /api/loans/13/return',
      'post /api/requests/45',
      'post /api/fines/pay',
      'post /logout',
    ],
  )
  for (const c of calls.filter((c) => c.method !== 'get'))
    assert.equal(c.headers.get('X-CSRF-TOKEN'), 'test-token')
  assert.equal(calls.filter((c) => c.url.endsWith('csrf')).length, 1)
  await api.register({})
  assert.equal(calls.filter((c) => c.url.endsWith('csrf')).length, 2)
})
test('Spring login HTML is never accepted as an authenticated response', async () => {
  http.defaults.adapter = async (config) => ({
    config,
    headers: { 'content-type': 'text/html' },
    data: '<html>Sign in</html>',
    status: 200,
  })
  assert.equal(await api.currentUser(), null)
  await assert.rejects(api.login('09000000000', 'test'), /Incorrect/)
})
test('Conflicts are explained in English', () => {
  const error = new AxiosError(
    'Conflict',
    'ERR_BAD_REQUEST',
    { method: 'delete', url: '/api/books/45' },
    null,
    { status: 409 },
  )
  assert.match(errorText(error), /deleted/)
})
