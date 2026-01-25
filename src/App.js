import { useMemo, useState } from 'react';
import './App.css';
import Dashboard from './components/Dashboard/Dashboard';
import LoginSignup from './components/LoginSignup/LoginSignup';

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

  const handleLogout = () => {
    localStorage.removeItem(sessionStorageKey)
    setCurrentUser(null)
  }

  const handleThemeToggle = () => {
    setTheme((prev) => {
      const nextTheme = prev === 'light' ? 'dark' : 'light'
      localStorage.setItem(themeStorageKey, nextTheme)
      return nextTheme
    })
  }

  return (
    <div
      className={`app ${currentUser ? 'app--dashboard' : ''} app--${theme}`}
    >
      {currentUser ? (
        <Dashboard
          currentUser={currentUser}
          onLogout={handleLogout}
          theme={theme}
          onThemeToggle={handleThemeToggle}
        />
      ) : (
        <LoginSignup onAuthSuccess={setCurrentUser} />
      )}
    </div>
  );
}

export default App;
