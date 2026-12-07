import { useState, useEffect } from 'react'
import { api, errorText } from './api'
import { Icon, Cover, Loading, Problem } from './ui'
import { bookAction, number } from './library'

function Pages({ page, pages, choose }) {
  if (pages <= 1) return null
  const start = Math.max(0, Math.min(page - 2, pages - 5))
  return (
    <nav className="pages" aria-label="Catalog pages">
      <button aria-label="Previous page" disabled={!page} onClick={() => choose(page - 1)}>
        <Icon name="back" />
      </button>
      {Array.from({ length: Math.min(pages, 5) }, (_, i) => start + i).map((n) => (
        <button key={n} aria-current={page === n ? 'page' : undefined} onClick={() => choose(n)}>
          {n + 1}
        </button>
      ))}
      <button aria-label="Next page" disabled={page >= pages - 1} onClick={() => choose(page + 1)}>
        <Icon name="next" />
      </button>
    </nav>
  )
}

export function BookCard({ book, loans, blocked, admin, open, busy }) {
  const action = bookAction(book, loans, blocked)
  return (
    <article className="book-card">
      <button className="book-info" onClick={() => open('details', book)}>
        <Cover book={book} />
        <div className="details">
          <span className="category" dir="auto">
            {book.category}
          </span>
          <h3 dir="auto">{book.title}</h3>
          <div className="author" dir="auto">
            {book.author}
          </div>
          <span className="isbn">ISBN {book.isbn}</span>
        </div>
      </button>
      <div className="book-foot">
        <span className={book.availableCopies ? 'available' : 'out'}>
          {book.availableCopies} of {book.totalCopies} available
        </span>
        <div className="actions">
          {admin && (
            <button
              className="icon"
              aria-label={'Edit ' + book.title}
              onClick={() => open('edit', book)}
            >
              <Icon name="edit" size={16} />
            </button>
          )}
          <button
            className="secondary small-btn"
            disabled={action.disabled || busy}
            onClick={() => open(action.kind, book)}
          >
            {action.label}
          </button>
        </div>
      </div>
    </article>
  )
}

export default function Catalog({ categories, refresh, admin, ...props }) {
  const [search, setSearch] = useState('')
  const [term, setTerm] = useState('')
  const [category, setCategory] = useState('')
  const [available, setAvailable] = useState(false)
  const [page, setPage] = useState(0)
  const [list, setList] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const key = JSON.stringify([term, category, available, page, refresh, retry])
  const loading = result?.key !== key && !error
  const filtered = !!(search || category || available)
  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(search.trim())
      setPage(0)
    }, 280)
    return () => clearTimeout(timer)
  }, [search])
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    api
      .books(
        {
          search: term || undefined,
          categoryId: category || undefined,
          availableOnly: available,
          page,
          size: 12,
        },
        signal,
      )
      .then((data) => {
        if (signal.aborted) return
        const meta = data.page ?? data
        if (page > 0 && page >= meta.totalPages) {
          setPage(Math.max(0, meta.totalPages - 1))
          return
        }
        setError('')
        setResult({ key, books: data.content, total: meta.totalElements, pages: meta.totalPages })
      })
      .catch((err) => {
        if (!signal.aborted) setError(errorText(err))
      })
    return () => controller.abort()
  }, [term, category, available, page, key])
  function clear() {
    setSearch('')
    setTerm('')
    setCategory('')
    setAvailable(false)
    setPage(0)
  }
  return (
    <>
      <div className="heading rowline">
        <h1>Book catalog</h1>
        {admin && (
          <button className="primary" onClick={() => props.open('create')}>
            <Icon name="plus" />
            Add book
          </button>
        )}
      </div>
      <div className="tools">
        <div className="search inside">
          <Icon name="search" size={20} />
          <input
            type="search"
            aria-label="Search by title or author"
            placeholder="Search by title or author"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setPage(0)
          }}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <label className="toggle">
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => {
              setAvailable(e.target.checked)
              setPage(0)
            }}
          />
          <span />
          Available only
        </label>
      </div>
      <div className="rowline results">
        <div>
          {result ? number(result.total) + (result.total === 1 ? ' title' : ' titles') : 'Catalog'}
          {filtered && (
            <button className="link" onClick={clear}>
              Clear filters
            </button>
          )}
        </div>
        <div className="views">
          {['grid', 'list'].map((view, i) => (
            <button
              key={view}
              className="icon"
              aria-label={i ? 'List view' : 'Grid view'}
              aria-pressed={list === !!i}
              onClick={() => setList(!!i)}
            >
              <Icon name={view} size={17} />
            </button>
          ))}
        </div>
      </div>
      {error ? (
        <Problem
          text={error}
          retry={() => {
            setError('')
            setRetry(retry + 1)
          }}
        />
      ) : !result || (loading && !result.books.length) ? (
        <Loading />
      ) : !result.books.length ? (
        <div className="empty">
          <Icon name="search" size={30} />
          <h2>{filtered ? 'No matching books' : 'Your catalog is empty'}</h2>
          {filtered ? (
            <button className="link" onClick={clear}>
              Show all books
            </button>
          ) : (
            admin && 'Add a book to get started.'
          )}
        </div>
      ) : (
        <div className={'books' + (list ? ' as-list' : '')} aria-busy={loading}>
          {result.books.map((book) => (
            <BookCard key={book.id} {...props} admin={admin} busy={props.busy || loading} book={book} />
          ))}
        </div>
      )}
      {!error && result && (
        <Pages
          page={page}
          pages={result.pages}
          choose={(n) => {
            setPage(n)
            window.scrollTo(0, 0)
          }}
        />
      )}
    </>
  )
}
