import {
  ArrowLeftRight,
  BookOpen,
  LayoutDashboard,
  Library,
  Users,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigation = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Books', to: '/books', icon: BookOpen },
  { label: 'Students', to: '/students', icon: Users },
  { label: 'Issue & Return', to: '/issue-return', icon: ArrowLeftRight },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark">
          <Library size={19} strokeWidth={2.2} />
        </span>
        <span>LibraDesk</span>
      </div>

      <span className="sidebar-section-label">LIBRARY MENU</span>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <Icon className="nav-icon" size={18} strokeWidth={1.9} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-icon">
          <Library size={16} />
        </span>
        <div>
          <strong>Your library workspace</strong>
          <span>A calmer way to manage your collection.</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
