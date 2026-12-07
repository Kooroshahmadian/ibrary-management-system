import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { api, errorText } from './api'
import { Logo, Icon, Problem, Loading } from './ui'
import Dashboard from './Dashboard'

export function Access({ register = false, signIn, notice }) {
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = Object.fromEntries(new FormData(event.currentTarget))
    const { phoneNumber, password } = form
    setError('')
    setBusy(true)
    try {
      if (register) {
        if (!form.name.trim() || !form.lastName.trim())
          throw new Error('Enter your first and last name.')
        if (
          !password.trim() ||
          [...password].length < 8 ||
          new TextEncoder().encode(password).length > 72
        )
          throw new Error('Use at least 8 characters and at most 72 bytes for your password.')
        await api.register(form)
        navigate('/sign-in', { replace: true })
        signIn(null, 'Account created. Sign in to start borrowing.')
      } else {
        signIn(await api.login(phoneNumber, password))
      }
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="access">
      <aside className="scene">
        <Logo />
        <img className="illustration" src="/reading.svg" alt="" />
        <div className="caption">
          <h2>
            Your next chapter
            <br />
            <i>starts here.</i>
          </h2>
        </div>
      </aside>
      <section className="access-form">
        <Logo />
        <form onSubmit={submit}>
          <div className="eyebrow">Library account</div>
          <h1>{register ? 'Create account' : 'Welcome back'}</h1>
          <p>
            {register
              ? 'Join the library to borrow and reserve books.'
              : 'Sign in to browse the catalog and manage your loans.'}
          </p>
          {error ? (
            <Problem text={error} />
          ) : (
            !register &&
            notice && (
              <div role="status" className="message">
                {notice}
              </div>
            )
          )}
          {register && (
            <div className="fields">
              <label>
                First name
                <input name="name" autoComplete="given-name" required maxLength={100} />
              </label>
              <label>
                Last name
                <input name="lastName" autoComplete="family-name" required maxLength={100} />
              </label>
            </div>
          )}
          <label>
            Phone number
            <input
              type="tel"
              name="phoneNumber"
              inputMode="numeric"
              pattern="09[0-9]{9}"
              title="Enter 11 digits starting with 09"
              placeholder="09XXXXXXXXX"
              maxLength={11}
              autoComplete="username"
              required
            />
          </label>
          <label>
            Password
            <span className="inside">
              <input
                name="password"
                placeholder={register ? 'At least 8 characters' : 'Enter your password'}
                type={visible ? 'text' : 'password'}
                autoComplete={register ? 'new-password' : 'current-password'}
                required
              />
              <button
                type="button"
                className="icon"
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => setVisible(!visible)}
              >
                <Icon name={visible ? 'hidden' : 'eye'} />
              </button>
            </span>
          </label>
          <button disabled={busy} className="primary wide">
            {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
            <Icon name="arrow" />
          </button>
          <div className="switch-account">
            {register ? 'Already a member? ' : 'New to Folio? '}
            <Link to={register ? '/sign-in' : '/register'}>
              {register ? 'Sign in' : 'Create an account'}
            </Link>
          </div>
        </form>
      </section>
    </main>
  )
}

export default function App() {
  const [user, setUser] = useState(undefined)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  function signIn(value, text = '') {
    setNotice(text)
    setUser(value)
  }
  function restore() {
    return api
      .currentUser()
      .then(setUser)
      .catch((err) => setError(errorText(err)))
  }
  useEffect(() => {
    void restore()
    const expired = () => signIn(null, 'Your session ended. Please sign in again.')
    window.addEventListener('session-expired', expired)
    return () => window.removeEventListener('session-expired', expired)
  }, [])
  if (user === undefined)
    return (
      <main className="center">
        <Logo />
        {error ? (
          <Problem
            text={error}
            retry={() => {
              setError('')
              restore()
            }}
          />
        ) : (
          <Loading />
        )}
      </main>
    )
  if (user) return <Dashboard user={user} signedOut={() => signIn(null)} />
  return (
    <Routes>
      <Route path="/sign-in" element={<Access key="sign-in" signIn={signIn} notice={notice} />} />
      <Route path="/register" element={<Access key="register" signIn={signIn} register />} />
      <Route path="*" element={<Navigate to="/sign-in" replace />} />
    </Routes>
  )
}
