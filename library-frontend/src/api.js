import axios from 'axios'

export const http = axios.create({ timeout: 15000, withCredentials: true })
let csrf
const html = (res) =>
  res.headers['content-type']?.includes('text/html') ||
  (typeof res.data === 'string' && /^\s*</.test(res.data))

function expire() {
  csrf = undefined
  window.dispatchEvent(new Event('session-expired'))
}

async function read(path, params, signal) {
  const res = await http.get(path, { params, signal })
  if (html(res)) {
    if (res.config.url === '/api/auth/me') return null
    expire()
    throw new Error('Please sign in again.')
  }
  return res.data
}

async function write(method, url, data) {
  csrf ??= await read('/api/auth/csrf')
  const headers = { [csrf.headerName]: csrf.token }
  if (url === '/login') headers['Content-Type'] = 'application/x-www-form-urlencoded'
  const res = await http.request({ method, url, data, headers })
  if (url === '/logout') {
    csrf = undefined
    return
  }
  if (html(res)) {
    if (url === '/login') throw new Error('Incorrect phone number or password.')
    expire()
    throw new Error('Please sign in again.')
  }
  return res.data
}

http.interceptors.response.use(undefined, async (error) => {
  const status = error.response?.status
  const path = error.config?.url
  if (status === 401 && path !== '/api/auth/me' && path !== '/login') expire()
  if (status === 403) {
    csrf = undefined
    if (path !== '/api/auth/me' && path !== '/login' && path !== '/api/auth/register') {
      try {
        if (!(await currentUser())) expire()
      } catch {
        /* Preserve the original error. */
      }
    }
  }
  throw error
})

export function errorText(err) {
  if (!axios.isAxiosError(err)) return err.message || 'Please try again.'
  const status = err.response?.status
  const path = err.config?.url || ''
  if (!status || [502, 503, 504].includes(status))
    return 'Cannot reach the library server. Check your connection and try again.'
  if (status === 401) return 'Please sign in again.'
  if (status === 403)
    return 'Access denied or session expired. Sign in again and check your permissions.'
  if (status === 404) return 'This item is no longer available.'
  if (status === 409 && path.endsWith('/register')) return 'This phone number is already registered.'
  if (status === 409 && err.config.method === 'delete')
    return 'This title can’t be deleted while copies are on loan or reserved.'
  if (status === 409) return 'There aren’t enough free copies to reduce the inventory.'
  if (status === 400) return 'Check the form details and try again.'
  if (path.startsWith('/api/loans/') && !path.endsWith('/return'))
    return 'Unable to borrow this book. Another reader may have taken the last copy.'
  if (path.startsWith('/api/books') && ['post', 'put'].includes(err.config.method))
    return 'Could not save the book. Check the ISBN and try again.'
  return 'The server could not complete your request. Please try again.'
}

async function currentUser() {
  try {
    const data = await read('/api/auth/me')
    if (data == null) return null
    const phone = String(data.phoneNumber ?? data).trim()
    if (!/^09\d{9}$/.test(phone)) throw new Error('Unexpected sign-in response.')
    const admins = (import.meta.env?.VITE_ADMIN_PHONES || '').split(',').map((s) => s.trim())
    return { phone, admin: admins.includes(phone) }
  } catch (err) {
    if (err.response?.status === 401) return null
    throw err
  }
}

export const api = {
  currentUser,
  async login(username, password) {
    await write('post', '/login', new URLSearchParams({ username, password }))
    const user = await currentUser()
    if (!user) throw new Error('Incorrect phone number or password.')
    return user
  },
  register: (body) => write('post', '/api/auth/register', body),
  logout: () => write('post', '/logout'),
  categories: () => read('/api/categories'),
  books: (params, signal) => read('/api/books', params, signal),
  create: (body) => write('post', '/api/books', body),
  edit: (id, body) => write('put', '/api/books/' + id, body),
  remove: (id) => write('delete', '/api/books/' + id),
  borrow: (id) => write('post', '/api/loans/' + id),
  reserve: (id) => write('post', '/api/requests/' + id),
  return: (id) => write('post', '/api/loans/' + id + '/return'),
  active: () => read('/api/loans/active'),
  history: () => read('/api/loans/history'),
  debt: () => read('/api/fines/me'),
  pay: () => write('post', '/api/fines/pay'),
}
