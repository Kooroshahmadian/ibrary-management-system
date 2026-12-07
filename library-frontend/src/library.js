export const number = (n) => Number(n).toLocaleString('en-US')
export const date = (value) =>
  new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

export function dueStatus(dueAt, now) {
  const delta = Date.parse(dueAt) - now
  const days = Math.ceil(Math.abs(delta) / 86400000)
  if (delta < 0) return days === 1 ? 'Overdue' : days + ' days overdue'
  return days <= 1 ? 'Due within 24 hours' : days + ' days left'
}

export function restriction(loans, debt, now) {
  if (loans.some((loan) => Date.parse(loan.dueAt) < now)) {
    return 'Return overdue books before borrowing or reserving another title.'
  }
  if (debt > 0) return 'Pay your outstanding fine to borrow or reserve books.'
  return ''
}

export function bookAction(book, loans, blocked) {
  const owned = loans.some((loan) => loan.bookId === book.id)
  const available = book.availableCopies > 0
  if (owned) return { label: 'On your shelf', disabled: true }
  if (available && loans.length >= 3) return { label: 'Loan limit reached', disabled: true }
  return {
    label: available ? 'Borrow' : 'Reserve',
    disabled: !!blocked,
    kind: available ? 'borrow' : 'reserve',
  }
}

export function bookPayload(form, editing) {
  return {
    title: form.title.trim(),
    author: form.author.trim(),
    isbn: form.isbn.trim(),
    categoryId: Number(form.categoryId),
    [editing ? 'totalCopies' : 'initialCopies']: Number(form.copies),
  }
}

// Spring returns plain text for both successful and rejected circulation requests.
const replies = new Map([
  ['کتاب با موفقیت امانت گرفته شد.', [true, 'Book borrowed. Check My loans for the due date.']],
  ['کتاب با موفقیت بازگردانده شد.', [true, 'Book returned.']],
  ['کتاب با موفقیت رزرو شد.', [true, 'Reservation confirmed. You’re on the waiting list.']],
  ['شما قبلاً این کتاب را رزرو کرده‌اید.', [false, 'You’re already on the waiting list for this book.']],
  [
    'کتاب موجود است و می‌توانید آن را امانت بگیرید.',
    [false, 'A copy is available now. You can borrow it instead.'],
  ],
  ['ابتدا بدهی خود را پرداخت کنید.', [false, 'Pay your outstanding fine first.']],
  ['کتاب معوقه دارید.', [false, 'Please return your overdue books first.']],
  ['این کتاب را در امانت دارید.', [false, 'You already have this book on loan.']],
  ['Maximum loan limit reached', [false, 'You already have three active loans.']],
  ['No available copy', [false, 'No copies are available. Try reserving this book.']],
])
export function circulationResult(response) {
  const message = String(response?.message ?? response).trim()
  const [ok, text] = replies.get(message) ?? [
    false,
    'Could not confirm this request. Check your loans before trying again.',
  ]
  return { ok, text }
}
