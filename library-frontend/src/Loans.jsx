import { Cover, Icon } from './ui'
import { date, dueStatus, number } from './library'

export function Fine({ debt, open }) {
  return (
    <section className="fine">
      <div>
        <div className="eyebrow">Outstanding fines</div>
        <strong>
          {number(debt)} <small>{import.meta.env?.VITE_FINE_UNIT || 'IRR'}</small>
        </strong>
      </div>
      {debt > 0 ? (
        <button className="primary" onClick={() => open('pay')}>
          Pay in full
        </button>
      ) : (
        <span>
          <Icon name="check" size={16} />
          All paid
        </span>
      )}
    </section>
  )
}

export default function Loans({ loans, history, debt, now, open }) {
  return (
    <>
      <div className="heading">
        <h1>My loans</h1>
      </div>
      <Fine debt={debt} open={open} />
      <div className="section-title">
        <h2>Active loans</h2>
        <span>{loans.length} of 3</span>
      </div>
      <div className="panel">
        {loans.length === 0 && <div className="empty">You have no books on loan.</div>}
        {loans.map((loan) => (
          <article className="loan" key={loan.loanId}>
            <Cover book={loan} />
            <div className="title">
              <h3 dir="auto">{loan.title}</h3>
              <span dir="auto">{loan.author}</span>
            </div>
            <div>
              <small>Borrowed</small>
              {date(loan.createdAt)}
            </div>
            <div>
              <small>Due date</small>
              {date(loan.dueAt)}
            </div>
            <span className={Date.parse(loan.dueAt) < now ? 'late' : 'on-time'}>
              {dueStatus(loan.dueAt, now)}
            </span>
            <button className="secondary" onClick={() => open('return', loan)}>
              Return book
            </button>
          </article>
        ))}
      </div>
      <div className="section-title">
        <h2>Loan history</h2>
        <span>{history.length}</span>
      </div>
      <div className="panel">
        {!history.length ? (
          <div className="empty">Returned books will appear here.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Borrowed</th>
                <th>Due date</th>
                <th>Returned</th>
              </tr>
            </thead>
            <tbody>
              {history.map((loan) => (
                <tr key={loan.loanId}>
                  <td>
                    <strong dir="auto">{loan.title}</strong>
                    <small dir="auto">{loan.author}</small>
                  </td>
                  <td data-label="Borrowed">{date(loan.createdAt)}</td>
                  <td data-label="Due date">{date(loan.dueAt)}</td>
                  <td data-label="Returned">{date(loan.returnedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
