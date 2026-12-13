import axios from 'axios'
import { AlertCircle, ArrowLeftRight, LoaderCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'

const API_BASE_URL = 'http://localhost:5000/api'

function IssueBookFormModal({ error, isSaving, onClose, onSubmit }) {
  const [books, setBooks] = useState([])
  const [students, setStudents] = useState([])
  const [bookId, setBookId] = useState('')
  const [studentId, setStudentId] = useState('')
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [optionsError, setOptionsError] = useState('')
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([
      axios.get(`${API_BASE_URL}/books`),
      axios.get(`${API_BASE_URL}/students`),
    ])
      .then(([booksResponse, studentsResponse]) => {
        if (!active) return
        setBooks(Array.isArray(booksResponse.data) ? booksResponse.data : [])
        setStudents(Array.isArray(studentsResponse.data) ? studentsResponse.data : [])
      })
      .catch((requestError) => {
        if (active) {
          setOptionsError(
            requestError.response?.data?.message
              || requestError.message
              || 'Could not load books and students.',
          )
        }
      })
      .finally(() => {
        if (active) setLoadingOptions(false)
      })

    return () => {
      active = false
    }
  }, [])

  const availableBooks = books.filter(
    (book) => Number(book.availableCopies) > 0,
  )

  const handleSubmit = (event) => {
    event.preventDefault()
    setValidationError('')

    if (!bookId || !studentId) {
      setValidationError('Select both a book and a student.')
      return
    }

    onSubmit({ bookId, studentId })
  }

  const closeOnBackdrop = (event) => {
    if (event.target === event.currentTarget && !isSaving) onClose()
  }

  return (
    <div className="modal-backdrop" onMouseDown={closeOnBackdrop}>
      <section
        className="book-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="issue-book-form-title"
      >
        <header className="book-modal-header">
          <span className="modal-book-icon"><ArrowLeftRight size={19} /></span>
          <div>
            <h2 id="issue-book-form-title">Issue a book</h2>
            <p>Select a student and an available copy.</p>
          </div>
          <button
            className="modal-close"
            type="button"
            aria-label="Close form"
            onClick={onClose}
            disabled={isSaving}
          >
            <X size={18} />
          </button>
        </header>

        <form className="book-form" onSubmit={handleSubmit}>
          {(validationError || error || optionsError) && (
            <div className="modal-error" role="alert">
              <AlertCircle size={16} />
              <span>{validationError || error || optionsError}</span>
            </div>
          )}

          {loadingOptions ? (
            <div className="issue-options-loading" role="status">
              <LoaderCircle className="refresh-icon is-spinning" size={18} />
              Loading available books and students…
            </div>
          ) : (
            <div className="book-form-grid">
              <label className="form-field form-field-wide">
                <span>Book <b>*</b></span>
                <select
                  value={bookId}
                  onChange={(event) => {
                    setBookId(event.target.value)
                    setValidationError('')
                  }}
                  required
                >
                  <option value="">Select an available book</option>
                  {availableBooks.map((book) => (
                    <option key={book._id} value={book._id}>
                      {book.title} — {book.availableCopies} available
                    </option>
                  ))}
                </select>
                {availableBooks.length === 0 && (
                  <small className="issue-options-note">
                    No books currently have available copies.
                  </small>
                )}
              </label>

              <label className="form-field form-field-wide">
                <span>Student <b>*</b></span>
                <select
                  value={studentId}
                  onChange={(event) => {
                    setStudentId(event.target.value)
                    setValidationError('')
                  }}
                  required
                >
                  <option value="">Select a student</option>
                  {students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {student.name} — {student.rollNumber}
                    </option>
                  ))}
                </select>
                {students.length === 0 && (
                  <small className="issue-options-note">
                    No students are available.
                  </small>
                )}
              </label>
            </div>
          )}

          <footer className="book-form-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              className="primary-button"
              type="submit"
              disabled={
                isSaving
                || loadingOptions
                || availableBooks.length === 0
                || students.length === 0
              }
            >
              {isSaving && <LoaderCircle className="refresh-icon is-spinning" size={15} />}
              {isSaving ? 'Issuing…' : 'Issue book'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default IssueBookFormModal
