import { AlertCircle, LoaderCircle, UserRound, X } from 'lucide-react'
import { useState } from 'react'

const createInitialForm = (student) => ({
  name: student?.name || '',
  rollNumber: student?.rollNumber || '',
  email: student?.email || '',
  department: student?.department || '',
  year: student?.year == null ? '' : String(student.year),
  phone: student?.phone || '',
})

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function StudentFormModal({ student, error, isSaving, onClose, onSubmit }) {
  const [form, setForm] = useState(() => createInitialForm(student))
  const [validationError, setValidationError] = useState('')

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setValidationError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const requiredFields = ['name', 'rollNumber', 'email', 'department']
    if (requiredFields.some((field) => !form[field].trim())) {
      setValidationError('Please complete all required fields.')
      return
    }

    const email = form.email.trim()
    if (!emailPattern.test(email)) {
      setValidationError('Enter a valid email address.')
      return
    }

    const year = Number(form.year)
    if (
      form.year === ''
      || !Number.isInteger(year)
      || year < 1
      || year > 4
    ) {
      setValidationError('Year of study must be between 1 and 4.')
      return
    }

    onSubmit({
      name: form.name.trim(),
      rollNumber: form.rollNumber.trim(),
      email: email.toLowerCase(),
      department: form.department.trim(),
      year,
      phone: form.phone.trim(),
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
        aria-labelledby="student-form-title"
      >
        <header className="book-modal-header">
          <span className="modal-book-icon"><UserRound size={19} /></span>
          <div>
            <h2 id="student-form-title">{student ? 'Edit student' : 'Add a student'}</h2>
            <p>
              {student
                ? 'Update this student’s profile details.'
                : 'Add a reader to your library community.'}
            </p>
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
            <label className="form-field">
              <span>Name <b>*</b></span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={updateField}
                placeholder="Student name"
                autoComplete="name"
                required
              />
            </label>
            <label className="form-field">
              <span>Roll number <b>*</b></span>
              <input
                type="text"
                name="rollNumber"
                value={form.rollNumber}
                onChange={updateField}
                placeholder="e.g. 24CS001"
                required
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Email <b>*</b></span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={updateField}
                placeholder="student@example.edu"
                autoComplete="email"
                required
              />
            </label>
            <label className="form-field">
              <span>Department <b>*</b></span>
              <input
                type="text"
                name="department"
                value={form.department}
                onChange={updateField}
                placeholder="e.g. Computer Science"
                required
              />
            </label>
            <label className="form-field">
              <span>Year <b>*</b></span>
              <input
                type="number"
                name="year"
                value={form.year}
                onChange={updateField}
                placeholder="1–4"
                min="1"
                max="4"
                step="1"
                required
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Phone <small>(optional)</small></span>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={updateField}
                placeholder="Phone number"
                autoComplete="tel"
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
              {isSaving ? 'Saving…' : student ? 'Save changes' : 'Add student'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default StudentFormModal
