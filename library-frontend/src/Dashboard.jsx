import { useState, useEffect, useRef } from 'react'
import { Navigate, NavLink, useLocation } from 'react-router-dom'
import { api, errorText } from './api'
import { restriction, circulationResult } from './library'
import { Icon, Logo, Loading, Problem } from './ui'
import Catalog from './Catalog'
import Loans from './Loans'
import Actions from './Actions'

export default function Dashboard({ user, signedOut }) {
  const { pathname } = useLocation()
  const [account, setAccount] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState(null)
  const [modal, setModal] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [now, setNow] = useState(Date.now)
  const generation = useRef(0)
  const locked = useRef(false)

  function load() {
    const id = ++generation.current
    return Promise.all([api.categories(), api.active(), api.history(), api.debt()])
      .then(([categories, loans, history, debt]) => {
        if (id !== generation.current) return
        setAccount({ categories, loans, history, debt: Number(debt) })
        setLoadError('')
        setNow(Date.now())
      })
      .catch((err) => {
        if (id === generation.current) setLoadError(errorText(err))
      })
  }
  function reload() {
    setRefresh((n) => n + 1)
    return load()
  }
  useEffect(() => {
    void load()
    const sync = () => {
      if (!document.hidden && !locked.current) reload()
    }
    const timer = setInterval(sync, 60000)
    window.addEventListener('focus', sync)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', sync)
    }
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 6500)
    return () => clearTimeout(timer)
  }, [notice])
  function open(kind, item) {
    setError('')
    setModal({ kind, item })
  }
  function close() {
    setError('')
    setModal(null)
  }
  async function signOut() {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    try {
      await api.logout()
      signedOut()
    } catch (err) {
      setNotice({ ok: false, text: errorText(err) })
    } finally {
      locked.current = false
      setBusy(false)
    }
  }
  async function execute(body) {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    setError('')
    const { kind, item } = modal
    const actions = {
      create: () => api.create(body),
      edit: () => api.edit(item.id, body),
      remove: () => api.remove(item.id),
      pay: () => api.pay(),
      return: () => api.return(item.loanId),
      borrow: () => api.borrow(item.id),
      reserve: () => api.reserve(item.id),
    }
    try {
      const response = await actions[kind]()
      const messages = {
        create: 'Book added to the catalog.',
        edit: 'Book updated.',
        remove: 'Book deleted.',
        pay: Number(response) > 0 ? 'Payment recorded.' : 'There is no outstanding fine.',
      }
      setNotice(messages[kind] ? { ok: true, text: messages[kind] } : circulationResult(response))
      close()
    } catch (err) {
      if (['create', 'edit'].includes(kind)) setError(errorText(err))
      else {
        close()
        setNotice({ ok: false, text: errorText(err) })
      }
    } finally {
      await reload()
      locked.current = false
      setBusy(false)
    }
  }
  if (!['/catalog', '/loans'].includes(pathname)) return <Navigate to="/catalog" replace />
  const blocked = account && restriction(account.loans, account.debt, now)
  return (
    <>
      <header>
        <div className="wrap top">
          <Logo />
          <nav aria-label="Library">
            <NavLink to="/catalog">
              <Icon name="shelf" />
              Catalog
            </NavLink>
            <NavLink to="/loans">
              <Icon name="book" />
              My loans {account && <span className="count">{account.loans.length}</span>}
            </NavLink>
          </nav>
          <div className="profile">
            <div>
              <strong>{user.phone}</strong>
              <small>{user.admin ? 'Administrator' : 'Member'}</small>
            </div>
            <button
              className="icon"
              title="Sign out"
              aria-label="Sign out"
              disabled={busy}
              onClick={signOut}
            >
              <Icon name="exit" />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap content">
        {loadError && <Problem text={loadError} retry={reload} />}
        {!account ? (
          !loadError && <Loading />
        ) : (
          <>
            {blocked && (
              <div className="warning">
                <Icon name="alert" />
                {blocked}
                {pathname === '/catalog' && <NavLink to="/loans">View loans</NavLink>}
              </div>
            )}
            <div hidden={pathname !== '/catalog'}>
              <Catalog
                categories={account.categories}
                loans={account.loans}
                refresh={refresh}
                admin={user.admin}
                open={open}
                busy={busy}
                blocked={blocked}
              />
            </div>
            {pathname === '/loans' && <Loans {...account} now={now} open={open} />}
            {modal && (
              <Actions
                key={modal.kind}
                {...{ modal, open, close, busy, error, account, blocked, execute }}
                admin={user.admin}
              />
            )}
          </>
        )}
      </main>
      {notice && (
        <div className={'toast-message' + (notice.ok ? '' : ' failed')} role="status">
          <Icon name={notice.ok ? 'check' : 'alert'} />
          {notice.text}
          <button aria-label="Dismiss" className="icon" onClick={() => setNotice(null)}>
            <Icon name="close" />
          </button>
        </div>
      )}
    </>
  )
}
