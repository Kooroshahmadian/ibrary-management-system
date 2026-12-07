import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { Access } from '../src/App'
import { BookCard } from '../src/Catalog'
import Loans from '../src/Loans'
import Actions from '../src/Actions'

const book = {
  id: 8,
  title: 'Emma',
  author: 'Jane Austen',
  category: 'Classics',
  isbn: '00001234',
  totalCopies: 2,
  availableCopies: 1,
}
const account = { loans: [], categories: [{ id: 3, name: 'Classics' }], debt: 0, history: [] }
const loan = {
  ...book,
  bookId: 8,
  loanId: 3,
  createdAt: '2026-01-01T10:00:00Z',
  dueAt: '2026-01-15T10:00:00Z',
}
export const views = {
  signIn: renderToStaticMarkup(
    <MemoryRouter>
      <Access />
    </MemoryRouter>,
  ),
  register: renderToStaticMarkup(
    <MemoryRouter>
      <Access register />
    </MemoryRouter>,
  ),
  member: renderToStaticMarkup(<BookCard book={book} loans={[]} />),
  admin: renderToStaticMarkup(<BookCard book={book} loans={[]} admin />),
  edit: renderToStaticMarkup(<Actions account={account} modal={{ kind: 'edit', item: book }} admin />),
  unavailable: renderToStaticMarkup(<BookCard book={{ ...book, availableCopies: 0 }} loans={[]} />),
  loans: renderToStaticMarkup(
    <Loans {...account} loans={[loan]} now={Date.parse('2026-01-20T10:00:00Z')} debt={100000} />,
  ),
  history: renderToStaticMarkup(
    <Loans {...account} history={[{ ...loan, returnedAt: '2026-01-14T10:00:00Z' }]} />,
  ),
}
