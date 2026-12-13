import { Bell, Search } from 'lucide-react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'
import BooksPage from './pages/BooksPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import IssueReturnPage from './pages/IssueReturnPage.jsx'
import StudentsPage from './pages/StudentsPage.jsx'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar />
        <div className="app-main">
          <header className="topbar">
            <label className="search-field">
              <Search size={18} aria-hidden="true" />
              <input type="search" placeholder="Search your library" aria-label="Search your library" />
              <kbd>⌘ K</kbd>
            </label>
            <div className="topbar-actions">
              <span className="notification-icon" aria-label="Notifications">
                <Bell size={19} />
                <span className="notification-dot" />
              </span>
              <div className="profile-avatar" aria-hidden="true">LA</div>
              <div className="profile-copy">
                <span className="profile-name">Library Admin</span>
                <span className="profile-role">Workspace</span>
              </div>
            </div>
          </header>
          <main className="page-content">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/books" element={<BooksPage />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/issue-return" element={<IssueReturnPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
