import axios from 'axios'
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import BookFormModal from '../components/BookFormModal.jsx'
import { API_BASE_URL } from '../api'

const BOOKS_API_URL = `${API_BASE_URL}/books`

const requestBooks = async () => {
  const response = await axios.get(BOOKS_API_URL)
  if (!Array.isArray(response.data)) {
    throw new Error('The server returned an unexpected book list.')
  }
  return response.data
}

const getApiErrorMessage = (error) => (
  error.response?.data?.message
    || error.message
    || 'Something went wrong. Please try again.'
)

const formatNumber = (value) => (
  Number.isFinite(Number(value)) ? Number(value).toLocaleString() : '—'
)

function BooksPage() {
  const [books, setBooks] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [addingBook, setAddingBook] = useState(false)
  const [editingBook, setEditingBook] = useState(null)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let active = true

    requestBooks()
      .then((data) => {
        if (active) setBooks(data)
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

  const refreshBooks = useCallback(async () => {
    setRefreshing(true)
    setLoadError('')

    try {
      setBooks(await requestBooks())
    } catch (error) {
      setLoadError(getApiErrorMessage(error))
    } finally {
      setRefreshing(false)
    }
  }, [])

  const openAddForm = () => {
    setFormError('')
    setEditingBook(null)
    setAddingBook(true)
  }

  const openEditForm = (book) => {
    setFormError('')
    setAddingBook(false)
    setEditingBook(book)
  }

  const closeForm = () => {
    if (saving) return
    setAddingBook(false)
    setEditingBook(null)
    setFormError('')
  }

  const saveBook = async (bookData) => {
    setSaving(true)
    setFormError('')

    try {
      if (editingBook) {
        await axios.put(`${BOOKS_API_URL}/${editingBook._id}`, bookData)
        setFeedback({ type: 'success', text: 'Book updated successfully.' })
      } else {
        await axios.post(BOOKS_API_URL, bookData)
        setFeedback({ type: 'success', text: 'Book added successfully.' })
      }

      setAddingBook(false)
      setEditingBook(null)
      await refreshBooks()
    } catch (error) {
      setFormError(getApiErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const deleteBook = async (book) => {
    const confirmed = window.confirm(
      `Delete "${book.title}"? This action cannot be undone.`,
    )
    if (!confirmed) return

    setDeletingId(book._id)
    setFeedback(null)

    try {
      const response = await axios.delete(`${BOOKS_API_URL}/${book._id}`)
      setFeedback({
        type: 'success',
        text: response.data?.message || 'Book deleted successfully.',
      })
      await refreshBooks()
    } catch (error) {
      setFeedback({ type: 'error', text: getApiErrorMessage(error) })
    } finally {
      setDeletingId(null)
    }
  }

  const normalizedSearch = search.trim().toLowerCase()
  const filteredBooks = normalizedSearch
    ? books.filter((book) => (
      [book.title, book.author, book.isbn, book.category]
        .some((value) => String(value ?? '').toLowerCase().includes(normalizedSearch))
    ))
    : books

  const isFormOpen = addingBook || Boolean(editingBook)

  return (
    <section className="page-section books-page">
      <header className="page-heading books-heading">
        <div>
          <p className="eyebrow">LIBRARY MANAGEMENT</p>
          <h1>Books</h1>
          <p className="page-description">
            Browse and organize the books in your collection.
          </p>
        </div>
        <button className="primary-button" type="button" onClick={openAddForm}>
          <Plus size={17} />
          Add Book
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
            onClick={refreshBooks}
            disabled={refreshing}
          >
            Try again
          </button>
        </div>
      )}

      <div className="books-toolbar">
        <label className="books-search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, author, ISBN, or category"
            aria-label="Search books"
          />
          {search && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => setSearch('')}
            >
              <X size={15} />
            </button>
          )}
        </label>
        <span className="books-count">
          {filteredBooks.length} of {books.length} {books.length === 1 ? 'book' : 'books'}
        </span>
        <button
          className="secondary-button"
          type="button"
          onClick={refreshBooks}
          disabled={refreshing || loading}
        >
          <RefreshCw className={refreshing ? 'refresh-icon is-spinning' : 'refresh-icon'} size={15} />
          Refresh
        </button>
      </div>

      <div className="book-table-card">
        <div className="book-table-scroll">
          <table className="books-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Author</th>
                <th scope="col">ISBN</th>
                <th scope="col">Category</th>
                <th scope="col" className="number-column">Quantity</th>
                <th scope="col" className="number-column">Available</th>
                <th scope="col" className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="table-state-cell" colSpan="7">
                    <span className="table-state">
                      <LoaderCircle className="refresh-icon is-spinning" size={20} />
                      Loading books…
                    </span>
                  </td>
                </tr>
              ) : loadError && books.length === 0 ? (
                <tr>
                  <td className="table-state-cell" colSpan="7">
                    <div className="book-empty-state">
                      <span className="book-empty-icon"><AlertCircle size={22} /></span>
                      <strong>Books couldn’t be loaded</strong>
                      <span>Check the connection and try again.</span>
                    </div>
                  </td>
                </tr>
              ) : filteredBooks.length === 0 ? (
                <tr>
                  <td className="table-state-cell" colSpan="7">
                    <div className="book-empty-state">
                      <span className="book-empty-icon"><BookOpen size={23} /></span>
                      <strong>
                        {search ? 'No matching books' : 'Your catalog is empty'}
                      </strong>
                      <span>
                        {search
                          ? 'Try another title, author, ISBN, or category.'
                          : 'Add your first book to start building your collection.'}
                      </span>
                      {!search && (
                        <button className="text-button" type="button" onClick={openAddForm}>
                          Add your first book
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBooks.map((book) => (
                  <tr key={book._id}>
                    <td>
                      <div className="book-title-cell">
                        <span className="table-book-icon"><BookOpen size={16} /></span>
                        <span className="book-title">{book.title}</span>
                      </div>
                    </td>
                    <td>{book.author}</td>
                    <td><span className="book-isbn">{book.isbn}</span></td>
                    <td><span className="category-chip">{book.category}</span></td>
                    <td className="number-column">{formatNumber(book.quantity)}</td>
                    <td className="number-column">
                      <span className="available-count">
                        {formatNumber(book.availableCopies)}
                      </span>
                    </td>
                    <td className="actions-column">
                      <div className="book-row-actions">
                        <button
                          className="row-action edit-action"
                          type="button"
                          aria-label={`Edit ${book.title}`}
                          title="Edit book"
                          onClick={() => openEditForm(book)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="row-action delete-action"
                          type="button"
                          aria-label={`Delete ${book.title}`}
                          title="Delete book"
                          disabled={deletingId === book._id}
                          onClick={() => deleteBook(book)}
                        >
                          {deletingId === book._id
                            ? <LoaderCircle className="refresh-icon is-spinning" size={15} />
                            : <Trash2 size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <BookFormModal
          key={editingBook?._id || 'new-book'}
          book={editingBook}
          error={formError}
          isSaving={saving}
          onClose={closeForm}
          onSubmit={saveBook}
        />
      )}
    </section>
  )
}

export default BooksPage
