import axios from 'axios'
import {
  AlertCircle,
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  LoaderCircle,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import IssueBookFormModal from '../components/IssueBookFormModal.jsx'
import { API_BASE_URL } from '../api'

const ISSUES_API_URL = `${API_BASE_URL}/issued-books`

const requestIssuedBooks = async () => {
  const response = await axios.get(ISSUES_API_URL)
  if (!Array.isArray(response.data)) {
    throw new Error('The server returned an unexpected issued-book list.')
  }
  return response.data
}

const getApiErrorMessage = (error) => (
  error.response?.data?.message
    || error.message
    || 'Something went wrong. Please try again.'
)

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
}

function IssueReturnPage() {
  const [issuedBooks, setIssuedBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [issueModalOpen, setIssueModalOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const [issuing, setIssuing] = useState(false)
  const [returningId, setReturningId] = useState(null)

  useEffect(() => {
    let active = true

    requestIssuedBooks()
      .then((data) => {
        if (active) setIssuedBooks(data)
      })
      .catch((error) => {
        if (active) setLoadError(getApiErrorMessage(error))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const refreshIssues = useCallback(async () => {
    setRefreshing(true)
    setLoadError('')

    try {
      setIssuedBooks(await requestIssuedBooks())
    } catch (error) {
      setLoadError(getApiErrorMessage(error))
    } finally {
      setRefreshing(false)
    }
  }, [])

  const openIssueModal = () => {
    setFormError('')
    setIssueModalOpen(true)
  }

  const closeIssueModal = () => {
    if (issuing) return
    setIssueModalOpen(false)
    setFormError('')
  }

  const issueBook = async ({ bookId, studentId }) => {
    setIssuing(true)
    setFormError('')

    try {
      await axios.post(ISSUES_API_URL, { bookId, studentId })
      setIssueModalOpen(false)
      setFeedback({ type: 'success', text: 'Book issued successfully.' })
      await refreshIssues()
    } catch (error) {
      setFormError(getApiErrorMessage(error))
    } finally {
      setIssuing(false)
    }
  }

  const returnBook = async (issue) => {
    const title = issue.book?.title || 'this book'
    const studentName = issue.student?.name || 'this student'
    const confirmed = window.confirm(
      `Return "${title}" for ${studentName}?`,
    )
    if (!confirmed) return

    setReturningId(issue._id)
    setFeedback(null)

    try {
      await axios.put(`${ISSUES_API_URL}/${issue._id}/return`)
      setFeedback({ type: 'success', text: 'Book returned successfully.' })
      await refreshIssues()
    } catch (error) {
      setFeedback({ type: 'error', text: getApiErrorMessage(error) })
    } finally {
      setReturningId(null)
    }
  }

  return (
    <section className="page-section issue-return-page">
      <header className="page-heading books-heading">
        <div>
          <p className="eyebrow">LIBRARY MANAGEMENT</p>
          <h1>Issue &amp; Return</h1>
          <p className="page-description">
            Track active checkouts and manage due dates.
          </p>
        </div>
        <button className="primary-button" type="button" onClick={openIssueModal}>
          <Plus size={17} />
          Issue Book
        </button>
      </header>

      {feedback && (
        <div
          className={`feedback-banner ${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.type === 'error'
            ? <AlertCircle size={17} />
            : <CheckCircle2 size={17} />}
          <p>{feedback.text}</p>
          <button
            type="button"
            className="feedback-dismiss"
            aria-label="Dismiss message"
            onClick={() => setFeedback(null)}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {loadError && (
        <div className="feedback-banner error" role="alert">
          <AlertCircle size={17} />
          <p>{loadError}</p>
          <button
            className="text-button"
            type="button"
            onClick={refreshIssues}
            disabled={refreshing}
          >
            Try again
          </button>
        </div>
      )}

      <div className="books-toolbar">
        <span className="circulation-summary">
          <ArrowLeftRight size={16} />
          <strong>{issuedBooks.length}</strong>
          active {issuedBooks.length === 1 ? 'issue' : 'issues'}
        </span>
        <span className="books-count" />
        <button
          className="secondary-button"
          type="button"
          onClick={refreshIssues}
          disabled={refreshing || loading}
        >
          <RefreshCw
            className={refreshing ? 'refresh-icon is-spinning' : 'refresh-icon'}
            size={15}
          />
          Refresh
        </button>
      </div>

      <div className="book-table-card">
        <div className="book-table-scroll">
          <table className="books-table issue-table">
            <thead>
              <tr>
                <th scope="col">Book</th>
                <th scope="col">Student</th>
                <th scope="col">Roll number</th>
                <th scope="col">Issue date</th>
                <th scope="col">Due date</th>
                <th scope="col" className="actions-column">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="table-state-cell" colSpan="6">
                    <span className="table-state">
                      <LoaderCircle className="refresh-icon is-spinning" size={20} />
                      Loading issued books…
                    </span>
                  </td>
                </tr>
              ) : loadError && issuedBooks.length === 0 ? (
                <tr>
                  <td className="table-state-cell" colSpan="6">
                    <div className="book-empty-state">
                      <span className="book-empty-icon"><AlertCircle size={22} /></span>
                      <strong>Issued books couldn’t be loaded</strong>
                      <span>Check the connection and try again.</span>
                    </div>
                  </td>
                </tr>
              ) : issuedBooks.length === 0 ? (
                <tr>
                  <td className="table-state-cell" colSpan="6">
                    <div className="book-empty-state">
                      <span className="book-empty-icon"><BookOpen size={23} /></span>
                      <strong>No active issues</strong>
                      <span>Issue a book to add it to this list.</span>
                      <button className="text-button" type="button" onClick={openIssueModal}>
                        Issue your first book
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                issuedBooks.map((issue) => (
                  <tr key={issue._id}>
                    <td>
                      <div className="book-title-cell">
                        <span className="table-book-icon"><BookOpen size={16} /></span>
                        <span className="book-title">{issue.book?.title || 'Unknown book'}</span>
                      </div>
                    </td>
                    <td>{issue.student?.name || 'Unknown student'}</td>
                    <td>
                      <span className="book-isbn">
                        {issue.student?.rollNumber || '—'}
                      </span>
                    </td>
                    <td>{formatDate(issue.issueDate)}</td>
                    <td>{formatDate(issue.dueDate)}</td>
                    <td className="actions-column">
                      <button
                        className="return-button"
                        type="button"
                        disabled={returningId === issue._id}
                        onClick={() => returnBook(issue)}
                      >
                        {returningId === issue._id
                          ? <LoaderCircle className="refresh-icon is-spinning" size={14} />
                          : <CheckCircle2 size={14} />}
                        Return
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {issueModalOpen && (
        <IssueBookFormModal
          error={formError}
          isSaving={issuing}
          onClose={closeIssueModal}
          onSubmit={issueBook}
        />
      )}
    </section>
  )
}

export default IssueReturnPage
