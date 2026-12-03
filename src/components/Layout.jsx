import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { useState, useEffect } from 'react'
import { getCurrentTheme, setTheme, THEMES } from '../lib/theme.js'
import { Dumbbell, Home as HomeIcon, BookOpen, ClipboardList, LogOut, Moon, Sun } from 'lucide-react'

export default function Layout() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [currentTheme, setCurrentTheme] = useState(getCurrentTheme())
  const [installPrompt, setInstallPrompt] = useState(null)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleLogout = async () => {
    if (!window.confirm('Voulez-vous vraiment vous déconnecter ?')) return
    setLoggingOut(true)
    await logout()
    setLoggingOut(false)
    navigate('/login')
  }

  const handleInstall = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  const isActive = (path) => location.pathname === path

  return (
    <div className="min-h-screen bg-neutral-content/5">
      {/* Navbar (desktop) */}
      <nav className="navbar bg-base-200 shadow-md px-4 py-3">
        <div className="navbar-start">
          <button
            type="button"
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate('/')}
            aria-label="Accueil TrackMe"
          >
            <img src="/logo.svg" alt="" className="h-8 w-8" />
            <span className="text-xl font-bold text-primary">TrackMe</span>
          </button>
        </div>
        <div className="navbar-center hidden lg:flex gap-1">
          <button type="button" className={`btn btn-ghost ${isActive('/') ? 'btn-primary' : ''}`} onClick={() => navigate('/')}>Accueil</button>
          <button type="button" className={`btn btn-ghost ${isActive('/exercises') ? 'btn-primary' : ''}`} onClick={() => navigate('/exercises')}>Exercices</button>
          <button type="button" className={`btn btn-ghost ${isActive('/programs') ? 'btn-primary' : ''}`} onClick={() => navigate('/programs')}>Programmes</button>
          <button type="button" className={`btn btn-ghost ${isActive('/sessions') ? 'btn-primary' : ''}`} onClick={() => navigate('/sessions')}>Séances</button>
          {/* <button type="button" className={`btn btn-ghost ${isActive('/history') ? 'btn-primary' : ''}`} onClick={() => navigate('/history')}>Historique</button> */}
          {/* <button type="button" className={`btn btn-ghost ${isActive('/firebase-test') ? 'btn-primary' : ''}`} onClick={() => navigate('/firebase-test')}>Firebase Test</button> */}
        </div>
        <div className="navbar-end hidden lg:flex gap-2">
          {installPrompt && (
            <button type="button" className="btn btn-success btn-sm" onClick={handleInstall}>Installer</button>
          )}
          <div className="dropdown">
            <button type="button" className="btn btn-ghost btn-circle" aria-label="Thème" onClick={() => { const next = currentTheme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT; setTheme(next); setCurrentTheme(next) }}>
              {currentTheme === THEMES.DARK ? '☀️' : '🌙'}
            </button>
          </div>
          <button type="button" className="btn btn-error btn-sm" onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? 'Déconnexion...' : 'Déconnexion'}
          </button>
        </div>
      </nav>

      {/* Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        <Outlet />
      </main>

      {/* Dock mobile */}
      <div className="dock dock-lg sm:dock-xl lg:dock-xl lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-auto max-w-[95vw] rounded-2xl shadow-lg bg-base-200/90 backdrop-blur gap-2 p-2">
        <button type="button" className={isActive('/') ? 'dock-active' : ''} onClick={() => navigate('/')} aria-label="Accueil">
          <HomeIcon className="w-7 h-7" />
          <span className="dock-label hidden sm:inline">Accueil</span>
        </button>
        <button type="button" className={isActive('/exercises') ? 'dock-active' : ''} onClick={() => navigate('/exercises')} aria-label="Exercices">
          <Dumbbell className="w-7 h-7" />
          <span className="dock-label hidden sm:inline">Exercices</span>
        </button>
        <button type="button" className={isActive('/programs') ? 'dock-active' : ''} onClick={() => navigate('/programs')} aria-label="Programmes">
          <BookOpen className="w-7 h-7" />
          <span className="dock-label hidden sm:inline">Programmes</span>
        </button>
        <button type="button" className={isActive('/sessions') ? 'dock-active' : ''} onClick={() => navigate('/sessions')} aria-label="Séances">
          <ClipboardList className="w-7 h-7" />
          <span className="dock-label hidden sm:inline">Séances</span>
        </button>
        <button type="button" className="" onClick={() => { const next = currentTheme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT; setTheme(next); setCurrentTheme(next) }} aria-label="Thème">
          {currentTheme === THEMES.DARK ? <Sun className="w-7 h-7" /> : <Moon className="w-7 h-7" />}
        </button>
        <button type="button" className="" onClick={handleLogout} disabled={loggingOut} aria-label="Déconnexion">
          <LogOut className="w-7 h-7" />
        </button>
      </div>
    </div>
  )
}