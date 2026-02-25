import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { HiMoon, HiSun, HiLogout, HiHome, HiClipboardList, HiAcademicCap, HiUser } from 'react-icons/hi'

export default function Navbar() {
  const { currentUser, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const isActive = (path) => {
    return location.pathname === path
      ? 'flex items-center space-x-2 text-primary-600 dark:text-primary-400 font-bold bg-primary-50 dark:bg-primary-900/20 px-3 py-2 rounded-lg transition-all'
      : 'flex items-center space-x-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-2 rounded-lg transition-all'
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to={currentUser ? "/dashboard" : "/login"} className="flex items-center space-x-3 group outline-none">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20 transform group-hover:scale-105 transition-all duration-300 group-hover:rotate-3">
              <span className="text-white font-bold text-lg font-sans">S</span>
            </div>
            <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300">
              SkillForge AI
            </span>
          </Link>

          {currentUser && (
            <div className="flex items-center gap-1 sm:gap-2">
              <div className="hidden md:flex items-center gap-1 mr-2">
                <Link to="/dashboard" className={isActive('/dashboard')}>
                  <HiHome className="w-5 h-5" />
                  <span>Dashboard</span>
                </Link>

                <Link to="/modules" className={isActive('/modules')}>
                  <HiAcademicCap className="w-5 h-5" />
                  <span>Learn</span>
                </Link>

                <Link to="/assessment" className={isActive('/assessment')}>
                  <HiClipboardList className="w-5 h-5" />
                  <span>Assessment</span>
                </Link>

                <Link to="/profile" className={isActive('/profile')}>
                  <HiUser className="w-5 h-5" />
                  <span>Profile</span>
                </Link>
              </div>

              {/* Mobile Navigation Icons Only */}
              <div className="flex md:hidden items-center gap-1 mr-2">
                <Link to="/dashboard" className={isActive('/dashboard').replace('px-3', 'px-2')}>
                  <HiHome className="w-5 h-5" />
                </Link>
                <Link to="/modules" className={isActive('/modules').replace('px-3', 'px-2')}>
                  <HiAcademicCap className="w-5 h-5" />
                </Link>
              </div>

              <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1"></div>

              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-slate-500 hover:text-amber-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95"
                title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              >
                {isDark ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all active:scale-95 font-medium text-sm"
                title="Logout"
              >
                <HiLogout className="w-5 h-5" />
                <span className="hidden lg:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
