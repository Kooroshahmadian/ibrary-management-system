import { useEffect, useRef } from 'react'
const icons = {
  search: 'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
  plus: 'M12 4v16M4 12h16',
  close: 'M6 6l12 12M18 6 6 18',
  next: 'M9 5l7 7-7 7',
  back: 'M15 5l-7 7 7 7',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  exit: 'M10 3H4v18h6m-1-9h13m-5-5 5 5-5 5',
  book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  shelf: 'M3 4v16M7 4v16M12 7v13M16 4l5 16',
  edit: 'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  check: 'M4 12l5 5L20 6',
  eye: 'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hidden: 'M3 3l18 18M2 12q3-5 5-5m4-2q7-1 11 7l-3 4M5 15q5 6 11 3',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M4 5h1m4 0h12M4 12h1m4 0h12M4 19h1m4 0h12',
  alert: 'M12 7v6m0 3v.3M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  refresh: 'M20 9a8.5 8.5 0 1 0 0 7m0-13v6h-6',
}
export function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  )
}
export function Logo() {
  return (
    <span className="logo">
      <img src="/folio.svg" alt="" width="36" height="36" />
      Folio
    </span>
  )
}
export function Dialog({ title, close, busy, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) close()
      }}
    >
      <div className="dialog-body">
        <div className="rowline">
          <h2 id="dialog-title">{title}</h2>
          <button className="icon" aria-label="Close" onClick={close} disabled={busy}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Problem({ text, retry }) {
  return (
    <div className="problem" role="alert">
      <Icon name="alert" />
      <span>{text}</span>
      {retry && (
        <button className="link" onClick={retry}>
          Retry
        </button>
      )}
    </div>
  )
}
export function Loading() {
  return (
    <div role="status" className="loading">
      <span className="spinner-border spinner-border-sm" /> Loading…
    </div>
  )
}
const colors = [
  ['#1e5549', '#f6d69a', '#df915c', '#e7eee5'],
  ['#a5442e', '#ffe5b5', '#eaad7a', '#f6e8df'],
  ['#314568', '#efddba', '#9eaeca', '#e6e9ef'],
  ['#e7aa40', '#342b25', '#a53f2f', '#f5eedc'],
  ['#5f435e', '#f7dabf', '#cc887b', '#eee6ec'],
  ['#287078', '#f5e3b8', '#95c8b2', '#e1edec'],
]
export function Cover({ book }) {
  const index = Number(book.id ?? book.bookId) || 0
  const [ink, paper, accent, background] = colors[index % colors.length]
  return (
    <div className="art" aria-hidden="true" style={{ '--wash': background }}>
      <div className="cover" style={{ backgroundColor: ink, color: paper }}>
        <span dir="auto">{book.title}</span>
        <svg viewBox="0 0 100 70" fill="none">
          {index % 3 === 0 ? (
            <>
              <circle cx="50" cy="32" r="27" fill={accent} />
              {Array.from({ length: 8 }, (_, i) => (
                <path
                  key={i}
                  d={'M0 ' + (31 + i * 5) + 'q25 -23 50 0t50 0'}
                  stroke={paper}
                  strokeWidth="1.6"
                />
              ))}
            </>
          ) : index % 3 === 1 ? (
            <>
              <circle cx="71" cy="20" r="14" fill={accent} />
              {Array.from({ length: 7 }, (_, i) => (
                <path
                  key={i}
                  d={
                    'M' +
                    (8 + i * 5) +
                    ' 70V39a' +
                    (42 - i * 5) +
                    ' ' +
                    (34 - i * 4) +
                    ' 0 0 1 ' +
                    (84 - i * 10) +
                    ' 0v31'
                  }
                  stroke={paper}
                  strokeWidth="1.6"
                />
              ))}
            </>
          ) : (
            <>
              {Array.from({ length: 12 }, (_, i) => (
                <ellipse
                  key={i}
                  cx="50"
                  cy="36"
                  rx="10"
                  ry="32"
                  transform={'rotate(' + i * 15 + ' 50 36)'}
                  stroke={paper}
                />
              ))}
              <circle cx="50" cy="36" r="9" fill={accent} />
            </>
          )}
        </svg>
        <small dir="auto">{book.author}</small>
      </div>
    </div>
  )
}
