import axios from 'axios'
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Library,
  RefreshCw,
  Repeat2,
  Sparkles,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { API_BASE_URL } from '../api'

const metrics = [
  { label: 'Total Books', key: 'totalBooks', icon: BookOpen },
  { label: 'Total Students', key: 'totalStudents', icon: Users },
  { label: 'Issued Books', key: 'issuedBooks', icon: Repeat2 },
  { label: 'Returned Books', key: 'returnedBooks', icon: CheckCircle2 },
  { label: 'Available Copies', key: 'availableCopies', icon: Library },
]

const requestDashboardStats = async () => {
  const response = await axios.get(`${API_BASE_URL}/dashboard`)
  return response.data
}

const getRequestErrorMessage = (requestError) => (
  requestError.response?.data?.message
    || 'Unable to load dashboard statistics. Check the backend connection and try again.'
)

function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStats = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setStats(await requestDashboardStats())
    } catch (requestError) {
      setError(getRequestErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    requestDashboardStats()
      .then((data) => {
        if (active) setStats(data)
      })
      .catch((requestError) => {
        if (active) setError(getRequestErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <section className="page-section">
      <header className="page-heading">
        <div>
          <p className="eyebrow">LIBRARY OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="page-description">
            A clear view of your library, all in one place.
          </p>
        </div>
        <button
          className="refresh-button"
          type="button"
          onClick={fetchStats}
          disabled={loading}
        >
          <RefreshCw className={loading ? 'refresh-icon is-spinning' : 'refresh-icon'} size={15} />
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>

      {error && (
        <div className="dashboard-error" role="alert">
          <AlertCircle size={18} />
          <p>{error}</p>
        </div>
      )}

      <div className="stats-grid" aria-busy={loading}>
        {metrics.map(({ label, key, icon: Icon }) => (
          <article className="stat-card" key={key}>
            <div className="stat-card-top">
              <span className="stat-icon">
                <Icon size={18} />
              </span>
              <ArrowUpRight className="stat-trend" size={16} />
            </div>
            <span className="stat-label">{label}</span>
            <strong className="stat-value">
              {loading && !stats ? '…' : (stats?.[key] ?? '—')}
            </strong>
            <span className="stat-note">
              {loading && !stats ? 'Loading statistics' : stats ? 'Latest available data' : 'No data available'}
            </span>
          </article>
        ))}
      </div>
      {loading && !stats && (
        <p className="dashboard-loading" role="status">Loading dashboard statistics…</p>
      )}

      <div className="dashboard-grid">
        <section className="content-card welcome-card">
          <div className="welcome-copy">
            <span className="welcome-kicker">
              <Sparkles size={14} />
              YOUR LIBRARY, MADE SIMPLE
            </span>
            <h2>A little more room for stories.</h2>
            <p>
              Keep your collection organized, welcome readers, and make every
              checkout feel effortless.
            </p>
          </div>
          <span className="welcome-illustration" aria-hidden="true">
            <Library size={74} strokeWidth={1.15} />
          </span>
        </section>

        <section className="content-card activity-card">
          <div className="card-heading">
            <h2>Recent activity</h2>
            <span className="coming-soon">Coming soon</span>
          </div>
          <div className="activity-empty">
            <Clock3 size={22} strokeWidth={1.7} />
            <p>Your latest checkouts and returns will show up here.</p>
          </div>
        </section>
      </div>
    </section>
  )
}

export default DashboardPage
