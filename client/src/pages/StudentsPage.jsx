import axios from 'axios'
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import StudentFormModal from '../components/StudentFormModal.jsx'
import { API_BASE_URL } from '../api'

const STUDENTS_API_URL = `${API_BASE_URL}/students`

const requestStudents = async () => {
  const response = await axios.get(STUDENTS_API_URL)
  if (!Array.isArray(response.data)) {
    throw new Error('The server returned an unexpected student list.')
  }
  return response.data
}

const getApiErrorMessage = (error) => (
  error.response?.data?.message
    || error.message
    || 'Something went wrong. Please try again.'
)

const getInitials = (name = '') => (
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase()
)

function StudentsPage() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [addingStudent, setAddingStudent] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let active = true

    requestStudents()
      .then((data) => {
        if (active) setStudents(data)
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

  const refreshStudents = useCallback(async () => {
    setRefreshing(true)
    setLoadError('')

    try {
      setStudents(await requestStudents())
    } catch (error) {
      setLoadError(getApiErrorMessage(error))
    } finally {
      setRefreshing(false)
    }
  }, [])

  const openAddForm = () => {
    setFormError('')
    setEditingStudent(null)
    setAddingStudent(true)
  }

  const openEditForm = (student) => {
    setFormError('')
    setAddingStudent(false)
    setEditingStudent(student)
  }

  const closeForm = () => {
    if (saving) return
    setAddingStudent(false)
    setEditingStudent(null)
    setFormError('')
  }

  const saveStudent = async (studentData) => {
    setSaving(true)
    setFormError('')

    try {
      if (editingStudent) {
        await axios.put(`${STUDENTS_API_URL}/${editingStudent._id}`, studentData)
        setFeedback({ type: 'success', text: 'Student updated successfully.' })
      } else {
        await axios.post(STUDENTS_API_URL, studentData)
        setFeedback({ type: 'success', text: 'Student added successfully.' })
      }

      setAddingStudent(false)
      setEditingStudent(null)
      await refreshStudents()
    } catch (error) {
      setFormError(getApiErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const deleteStudent = async (student) => {
    const confirmed = window.confirm(
      `Delete ${student.name}? This action cannot be undone.`,
    )
    if (!confirmed) return

    setDeletingId(student._id)
    setFeedback(null)

    try {
      const response = await axios.delete(`${STUDENTS_API_URL}/${student._id}`)
      setFeedback({
        type: 'success',
        text: response.data?.message || 'Student deleted successfully.',
      })
      await refreshStudents()
    } catch (error) {
      setFeedback({ type: 'error', text: getApiErrorMessage(error) })
    } finally {
      setDeletingId(null)
    }
  }

  const normalizedSearch = search.trim().toLowerCase()
  const filteredStudents = normalizedSearch
    ? students.filter((student) => (
      [student.name, student.rollNumber, student.email, student.department]
        .some((value) => String(value ?? '').toLowerCase().includes(normalizedSearch))
    ))
    : students

  const isFormOpen = addingStudent || Boolean(editingStudent)

  return (
    <section className="page-section students-page">
      <header className="page-heading books-heading">
        <div>
          <p className="eyebrow">LIBRARY MANAGEMENT</p>
          <h1>Students</h1>
          <p className="page-description">
            Manage reader profiles and keep your community connected.
          </p>
        </div>
        <button className="primary-button" type="button" onClick={openAddForm}>
          <Plus size={17} />
          Add Student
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
            onClick={refreshStudents}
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
            placeholder="Search name, roll number, email, or department"
            aria-label="Search students"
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
          {filteredStudents.length} of {students.length} {students.length === 1 ? 'student' : 'students'}
        </span>
        <button
          className="secondary-button"
          type="button"
          onClick={refreshStudents}
          disabled={refreshing || loading}
        >
          <RefreshCw className={refreshing ? 'refresh-icon is-spinning' : 'refresh-icon'} size={15} />
          Refresh
        </button>
      </div>

      <div className="book-table-card">
        <div className="book-table-scroll">
          <table className="books-table students-table">
            <thead>
              <tr>
                <th scope="col">Student</th>
                <th scope="col">Roll number</th>
                <th scope="col">Email</th>
                <th scope="col">Department</th>
                <th scope="col" className="number-column">Year</th>
                <th scope="col">Phone</th>
                <th scope="col" className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="table-state-cell" colSpan="7">
                    <span className="table-state">
                      <LoaderCircle className="refresh-icon is-spinning" size={20} />
                      Loading students…
                    </span>
                  </td>
                </tr>
              ) : loadError && students.length === 0 ? (
                <tr>
                  <td className="table-state-cell" colSpan="7">
                    <div className="book-empty-state">
                      <span className="book-empty-icon"><AlertCircle size={22} /></span>
                      <strong>Students couldn’t be loaded</strong>
                      <span>Check the connection and try again.</span>
                    </div>
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td className="table-state-cell" colSpan="7">
                    <div className="book-empty-state">
                      <span className="book-empty-icon">
                        {search ? <Search size={22} /> : <Users size={23} />}
                      </span>
                      <strong>
                        {search ? 'No matching students' : 'No students yet'}
                      </strong>
                      <span>
                        {search
                          ? 'Try another name, roll number, email, or department.'
                          : 'Add your first student to start building your reader community.'}
                      </span>
                      {!search && (
                        <button className="text-button" type="button" onClick={openAddForm}>
                          Add your first student
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <div className="student-name-cell">
                        <span className="student-avatar">
                          {getInitials(student.name) || <UserRound size={15} />}
                        </span>
                        <span className="book-title">{student.name}</span>
                      </div>
                    </td>
                    <td><span className="book-isbn">{student.rollNumber}</span></td>
                    <td>{student.email}</td>
                    <td><span className="category-chip">{student.department}</span></td>
                    <td className="number-column">
                      <span className="student-year-chip">{student.year}</span>
                    </td>
                    <td>{student.phone || '—'}</td>
                    <td className="actions-column">
                      <div className="book-row-actions">
                        <button
                          className="row-action edit-action"
                          type="button"
                          aria-label={`Edit ${student.name}`}
                          title="Edit student"
                          onClick={() => openEditForm(student)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="row-action delete-action"
                          type="button"
                          aria-label={`Delete ${student.name}`}
                          title="Delete student"
                          disabled={deletingId === student._id}
                          onClick={() => deleteStudent(student)}
                        >
                          {deletingId === student._id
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
        <StudentFormModal
          key={editingStudent?._id || 'new-student'}
          student={editingStudent}
          error={formError}
          isSaving={saving}
          onClose={closeForm}
          onSubmit={saveStudent}
        />
      )}
    </section>
  )
}

export default StudentsPage
