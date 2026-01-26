import { useEffect, useMemo, useState } from 'react';
import './App.css';
import Dashboard from './components/Dashboard/Dashboard';
import Landing from './components/Landing/Landing';
import LoginSignup from './components/LoginSignup/LoginSignup';
import ProjectsOverview from './components/ProjectsOverview/ProjectsOverview';

function App() {
  const sessionStorageKey = useMemo(() => 'pp_current_user', [])
  const themeStorageKey = useMemo(() => 'pp_theme', [])
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem(sessionStorageKey)
      return stored ? JSON.parse(stored) : null
    } catch (error) {
      return null
    }
  })
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(themeStorageKey) || 'light'
    } catch (error) {
      return 'light'
    }
  })
  const [showAuth, setShowAuth] = useState(
    () => window.location.hash === '#auth'
  )
  const [selectedProjectId, setSelectedProjectId] = useState(null)

  useEffect(() => {
    const onPopState = (event) => {
      if (currentUser) return
      const nextShowAuth =
        event.state?.screen === 'auth' || window.location.hash === '#auth'
      setShowAuth(nextShowAuth)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [currentUser])

  useEffect(() => {
    if (currentUser) return
    const nextHash = showAuth ? '#auth' : ''
    const nextState = { screen: showAuth ? 'auth' : 'landing' }
    if (window.location.hash !== nextHash) {
      window.history.pushState(nextState, '', nextHash || window.location.pathname)
    } else {
      window.history.replaceState(nextState, '', window.location.href)
    }
  }, [showAuth, currentUser])

  const handleLogout = () => {
    localStorage.removeItem(sessionStorageKey)
    setCurrentUser(null)
    setSelectedProjectId(null)
  }

  const handleThemeToggle = () => {
    setTheme((prev) => {
      const nextTheme = prev === 'light' ? 'dark' : 'light'
      localStorage.setItem(themeStorageKey, nextTheme)
      return nextTheme
    })
  }

  const isLanding = !currentUser && !showAuth

  return (
    <div
      className={`app ${currentUser ? 'app--dashboard' : ''} ${
        isLanding ? 'app--landing' : ''
      } app--${theme}`}
    >
      {currentUser ? (
        selectedProjectId ? (
          <Dashboard
            currentUser={currentUser}
            onLogout={handleLogout}
            theme={theme}
            onThemeToggle={handleThemeToggle}
            initialProjectId={selectedProjectId}
            onBackToProjects={() => setSelectedProjectId(null)}
          />
        ) : (
          <ProjectsOverview onSelectProject={setSelectedProjectId} />
        )
      ) : showAuth ? (
        <LoginSignup
          onAuthSuccess={(user) => {
            setCurrentUser(user)
            setSelectedProjectId(null)
          }}
          onAuthCancel={() => setShowAuth(false)}
        />
      ) : (
        <Landing onSignIn={() => setShowAuth(true)} />
      )}
    </div>
  );
}

export default App;
