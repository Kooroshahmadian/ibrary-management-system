import { test } from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'vite'
import { mkdtemp, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const outDir = await mkdtemp(resolve('node_modules/folio-test-'))
try {
  await build({
    logLevel: 'error',
    publicDir: false,
    build: { ssr: 'tests/views.jsx', outDir, minify: false },
  })
  const { views } = await import(pathToFileURL(resolve(outDir, 'views.js')))
  test('English sign-in and registration forms', () => {
    assert.match(views.signIn, /Welcome back/)
    assert.match(views.register, /Last name/)
    assert.doesNotMatch(views.signIn, /Last name/)
    for (const html of Object.values(views)) assert.doesNotMatch(html, /[\u0600-\u06ff]/)
  })
  test('Only administrators see editing controls and the category is preselected', () => {
    assert.doesNotMatch(views.member, /Edit Emma/)
    assert.match(views.admin, /Edit Emma/)
    assert.match(views.edit, /value="3" selected/)
    assert.match(views.edit, /00001234/)
  })
  test('Inventory determines which button is visible', () => {
    assert.match(views.member, />Borrow</)
    assert.match(views.unavailable, />Reserve</)
  })
  test('Loans, payment, overdue status, and history render independently', () => {
    assert.match(views.loans, /5 days overdue/)
    assert.match(views.loans, /100,000/)
    assert.match(views.loans, /Return book/)
    assert.match(views.loans, /Pay in full/)
    assert.match(views.history, /Jan 14, 2026/)
    assert.doesNotMatch(views.history, /Pay in full/)
  })
} finally {
  await rm(outDir, { recursive: true, force: true })
}
