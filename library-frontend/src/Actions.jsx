import { useState } from 'react'
import { Dialog, Icon, Problem, Cover } from './ui'
import { bookAction, bookPayload, number } from './library'

function Editor({ book, categories, submit, busy, close }) {
  const [error, setError] = useState('')
  const categoryId = categories.find((c) => c.name === book?.category)?.id ?? ''
  function save(e) {
    e.preventDefault()
    const body = bookPayload(Object.fromEntries(new FormData(e.currentTarget)), !!book)
    if (!body.title || !body.author || !body.isbn) return setError('Complete all fields before saving.')
    setError('')
    submit(body)
  }
  return (
    <form onSubmit={save}>
      {error && <Problem text={error} />}
      <label>
        Title
        <input required name="title" defaultValue={book?.title} maxLength={255} />
      </label>
      <label>
        Author
        <input required name="author" defaultValue={book?.author} maxLength={255} />
      </label>
      <label>
        ISBN
        <input required name="isbn" defaultValue={book?.isbn} maxLength={255} />
      </label>
      <div className="fields">
        <label>
          Category
          <select name="categoryId" required defaultValue={categoryId}>
            <option value="" disabled>
              Select category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Total copies
          <input
            type="number"
            name="copies"
            required
            min="1"
            step="1"
            defaultValue={book?.totalCopies ?? 1}
          />
        </label>
      </div>
      {!categories.length && (
        <Problem text="There are no categories available. A category is required to save a book." />
      )}
      <div className="buttons">
        <button type="button" className="secondary" disabled={busy} onClick={close}>
          Cancel
        </button>
        <button className="primary" disabled={busy || !categories.length}>
          {busy ? 'Saving…' : book ? 'Save changes' : 'Add book'}
        </button>
      </div>
    </form>
  )
}

export default function Actions({ modal, admin, open, close, execute, busy, error, account, blocked }) {
  const { kind, item } = modal
  const { loans, categories, debt } = account
  const choices = {
    create: ['Add book'],
    edit: ['Edit book'],
    details: ['Book details'],
    borrow: ['Borrow book', 'This copy will be due in 14 days.', 'Borrow book'],
    reserve: [
      'Reserve book',
      'Join the waiting list. A returned copy will be checked out to you automatically when it’s your turn and you’re eligible.',
      'Join waiting list',
    ],
    return: [
      'Return book',
      'This will end your loan and release the copy to the library.',
      'Return book',
    ],
    remove: [
      'Delete book',
      'This title will be removed from the catalog. You cannot undo this here.',
      'Delete book',
    ],
    pay: [
      'Pay outstanding fines',
      'Confirm a simulated payment of ' +
        number(debt) +
        ' ' +
        (import.meta.env?.VITE_FINE_UNIT || 'IRR') +
        '. No money will be transferred.',
      'Confirm payment',
    ],
  }
  const [title, description, confirm] = choices[kind]
  const action = kind === 'details' && bookAction(item, loans, blocked)
  return (
    <Dialog title={title} busy={busy} close={close}>
      {error && <Problem text={error} />}
      {['create', 'edit'].includes(kind) ? (
        <Editor book={item} categories={categories} submit={execute} busy={busy} close={close} />
      ) : (
        <>
          {item && (
            <div className="selected">
              <Cover book={item} />
              <div>
                <h3 dir="auto">{item.title}</h3>
                <span dir="auto">{item.author}</span>
                <small>
                  {item.category ?? item.categoryName} · ISBN {item.isbn}
                </small>
                {kind === 'details' && (
                  <strong>
                    {item.availableCopies} of {item.totalCopies} copies available
                  </strong>
                )}
              </div>
            </div>
          )}
          {kind === 'details' ? (
            <>
              {blocked && <Problem text={blocked} />}
              <div className="buttons">
                {admin && (
                  <>
                    <button className="danger-link" onClick={() => open('remove', item)}>
                      <Icon name="trash" />
                      Delete
                    </button>
                    <button className="secondary" onClick={() => open('edit', item)}>
                      <Icon name="edit" />
                      Edit
                    </button>
                  </>
                )}
                <button
                  className="primary"
                  disabled={action.disabled}
                  onClick={() => open(action.kind, item)}
                >
                  {action.label}
                </button>
              </div>
            </>
          ) : (
            <>
              <p>{description}</p>
              <div className="buttons">
                <button className="secondary" onClick={close} disabled={busy}>
                  Cancel
                </button>
                <button
                  className={kind === 'remove' ? 'danger' : 'primary'}
                  onClick={() => execute()}
                  disabled={busy}
                >
                  {busy ? 'Please wait…' : confirm}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </Dialog>
  )
}
