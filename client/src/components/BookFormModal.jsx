import { AlertCircle, BookOpen, LoaderCircle, X } from 'lucide-react'
import { useState } from 'react'

const createInitialForm = (book) => ({
  title: book?.title || '',
  author: book?.author || '',
  isbn: book?.isbn || '',
  category: book?.category || '',
  quantity: String(book?.quantity ?? 0),
  availableCopies: String(book?.availableCopies ?? 0),
})

function BookFormModal({ book, error, isSaving, onClose, onSubmit }) {
  const [form, setForm] = useState(() => createInitialForm(book))
  const [validationError, setValidationError] = useState('')

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setValidationError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const requiredFields = ['title', 'author', 'isbn', 'category']
    if (requiredFields.some((field) => !form[field].trim())) {
      setValidationError('Please complete all required fields.')
      return
    }

    const quantity = Number(form.quantity)
    const availableCopies = Number(form.availableCopies)
    if (
      form.quantity === ''
      || form.availableCopies === ''
      || !Number.isFinite(quantity)
      || !Number.isFinite(availableCopies)
      || quantity < 0
      || availableCopies < 0
    ) {
      setValidationError('Quantity and available copies must be zero or greater.')
      return
    }

    onSubmit({
      title: form.title.trim(),
      author: form.author.trim(),
      isbn: form.isbn.trim(),
      category: form.category.trim(),
      quantity,
      availableCopies,
    })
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
        aria-labelledby="book-form-title"
      >
        <header className="book-modal-header">
          <span className="modal-book-icon"><BookOpen size={19} /></span>
          <div>
            <h2 id="book-form-title">{book ? 'Edit book' : 'Add a book'}</h2>
            <p>{book ? 'Update the details for this title.' : 'Add a title to your library collection.'}</p>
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
          {(validationError || error) && (
            <div className="modal-error" role="alert">
              <AlertCircle size={16} />
              <span>{validationError || error}</span>
            </div>
          )}

          <div className="book-form-grid">
            <label className="form-field form-field-wide">
              <span>Title <b>*</b></span>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={updateField}
                placeholder="e.g. The Midnight Library"
                required
              />
            </label>
            <label className="form-field">
              <span>Author <b>*</b></span>
              <input
                type="text"
                name="author"
                value={form.author}
                onChange={updateField}
                placeholder="Author name"
                required
              />
            </label>
            <label className="form-field">
              <span>ISBN <b>*</b></span>
              <input
                type="text"
                name="isbn"
                value={form.isbn}
                onChange={updateField}
                placeholder="ISBN"
                required
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Category <b>*</b></span>
              <input
                type="text"
                name="category"
                value={form.category}
                onChange={updateField}
                placeholder="e.g. Fiction"
                required
              />
            </label>
            <label className="form-field">
              <span>Quantity</span>
              <input
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={updateField}
                min="0"
                step="1"
                required
              />
            </label>
            <label className="form-field">
              <span>Available copies</span>
              <input
                type="number"
                name="availableCopies"
                value={form.availableCopies}
                onChange={updateField}
                min="0"
                step="1"
                required
              />
            </label>
          </div>

          <footer className="book-form-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving && <LoaderCircle className="refresh-icon is-spinning" size={15} />}
              {isSaving ? 'Saving…' : book ? 'Save changes' : 'Add book'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default BookFormModal
