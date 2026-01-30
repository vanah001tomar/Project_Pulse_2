import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore, useThemeStore } from '../../store'
import './Help.css'

const HelpView = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const userMenuRef = useRef(null)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const navItems = [
    { path: '/portfolio', label: 'Hierarchy' },
    { path: '/portfolio/roadmap', label: 'Roadmap' },
    { path: '/portfolio/priority', label: 'Priority' },
    { path: '/portfolio/progress', label: 'Progress' },
    { path: '/portfolio/help', label: 'Help' },
  ]

  return (
    <div className="portfolio-page help-page" data-theme={theme}>
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <div>
            <h1>Help</h1>
            <p>How Project Pulse works</p>
          </div>
        </div>

        <nav className="portfolio-nav">
          {navItems.map(item => (
            <button
              key={item.path}
              className={`portfolio-nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="portfolio-topbar-actions">
          <button className="icon-button" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <div className="user-menu-container" ref={userMenuRef}>
            <button
              className="user-chip"
              onClick={() => setShowUserMenu(!showUserMenu)}
              title={currentUser?.name}
            >
              {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
            </button>
            {showUserMenu && (
              <div className="user-dropdown">
                <div className="user-dropdown-header">
                  <div className="user-dropdown-avatar">
                    {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="user-dropdown-info">
                    <span className="user-dropdown-name">{currentUser?.name || 'User'}</span>
                    <span className="user-dropdown-email">{currentUser?.email || 'user@example.com'}</span>
                  </div>
                </div>
                <div className="user-dropdown-divider"></div>
                <button className="user-dropdown-signout" onClick={handleLogout}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="help-content">
        <section className="help-section">
          <h2>Overview</h2>
          <p>
            Project Pulse is a portfolio and delivery visibility tool that helps teams plan,
            prioritize, track, and execute work across Themes, Epics, and Features. It brings
            strategic intent and delivery status into a single view for leadership, product, and
            delivery teams.
          </p>
        </section>

        <section className="help-section">
          <div className="help-section-header">
            <h2>Core Hierarchy Builder (Foundation)</h2>
            <span className="help-pill">Theme → Epic → Feature</span>
          </div>
          <p>
            The hierarchy builder is the foundation of Project Pulse. It structures the portfolio
            so every plan, priority, and progress signal rolls up correctly from Features to Epics
            to Themes.
          </p>
          <ul className="help-list">
            <li>Create, edit, and link Themes, Epics, and Features.</li>
            <li>Drag and drop to reorder or re-parent items within the hierarchy.</li>
            <li>Status flow is consistent across all levels: Planned → In Progress → Done.</li>
            <li>Progress automatically rolls up from Features → Epics → Themes.</li>
            <li>Visual hierarchy view makes relationships and ownership clear at a glance.</li>
          </ul>
        </section>

        <section className="help-section">
          <h2>Epic & Feature Prioritization (WSJF-lite)</h2>
          <p>
            Prioritization applies to both Epics and Features using a lightweight WSJF model based
            on four inputs:
          </p>
          <div className="help-fields">
            <span>Business Value</span>
            <span>Time Criticality</span>
            <span>Risk Reduction</span>
            <span>Effort</span>
          </div>
          <div className="help-formula">
            WSJF = (Business Value + Time Criticality + Risk Reduction) ÷ Effort
          </div>
          <ul className="help-list">
            <li>Ranked backlog orders items by WSJF score to guide sequencing.</li>
            <li>Priority heatmap highlights high-value work against effort.</li>
          </ul>
        </section>

        <section className="help-section">
          <h2>Roadmap View</h2>
          <p>
            The roadmap provides a timeline view by month and quarter to support high-level
            planning and sequencing.
          </p>
          <ul className="help-list">
            <li>Themes appear as the top level, with Epics grouped underneath.</li>
            <li>Features are scheduled across time to show delivery flow.</li>
            <li>Drag timeline bars to quickly reschedule Epics or Features.</li>
            <li>Best for leadership visibility and portfolio-level alignment.</li>
          </ul>
        </section>

        <section className="help-section">
          <h2>Progress & Delivery Dashboard</h2>
          <p>
            Progress tracking combines roll-up completion, delivery health, and schedule signals to
            show how work is trending across the portfolio.
          </p>
          <ul className="help-list">
            <li>Completion percentages are shown for Themes, Epics, and Features.</li>
            <li>Health indicators surface on-track, at-risk, and blocked work.</li>
            <li>Planned versus actual delivery is reflected through progress trends and metrics.</li>
            <li>Visual cues like progress bars and status colors make delivery signals easy to scan.</li>
          </ul>
        </section>

        <section className="help-section">
          <h2>Dependency Management</h2>
          <p>
            Dependencies keep delivery teams focused on blockers without adding complexity.
          </p>
          <ul className="help-list">
            <li>Mark Feature A as blocking Feature B to capture real delivery constraints.</li>
            <li>Unresolved dependencies are highlighted with risk indicators.</li>
            <li>A clear dependency list is available per Epic and Feature.</li>
          </ul>
        </section>

        <section className="help-section">
          <h2>Roles & Views (Lightweight)</h2>
          <p>
            Project Pulse supports three primary personas with tailored entry points:
          </p>
          <div className="help-roles">
            <div className="help-role-card">
              <h3>Executive</h3>
              <p>Roadmap visibility, outcomes, and high-level progress.</p>
            </div>
            <div className="help-role-card">
              <h3>Product</h3>
              <p>Epics, prioritization, and backlog health.</p>
            </div>
            <div className="help-role-card">
              <h3>Delivery</h3>
              <p>Features, execution status, dependencies, and progress tracking.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default HelpView
