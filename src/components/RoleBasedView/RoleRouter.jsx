import React from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore, { ROLES } from '../../store/useAuthStore'
import { useThemeStore } from '../../store'
import './RoleBasedView.css'

const RoleRouter = () => {
  const navigate = useNavigate()
  const { currentUser, getUserRole, setUserRole } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  
  const currentRole = getUserRole()

  const roleConfig = {
    [ROLES.EXEC]: {
      label: 'Executive',
      description: 'Focus on strategic outcomes, roadmap, and delivery health',
      icon: '📊',
      primaryAction: { path: '/portfolio/roadmap', label: 'View Roadmap' },
      secondaryAction: { path: '/portfolio/progress', label: 'Check Progress' },
      quickActions: [
        { icon: '🗓️', title: 'Roadmap', description: 'Timeline view of all initiatives', path: '/portfolio/roadmap' },
        { icon: '📈', title: 'Progress', description: 'Health and delivery metrics', path: '/portfolio/progress' },
        { icon: '🎯', title: 'Themes', description: 'Strategic outcome areas', path: '/portfolio' },
      ]
    },
    [ROLES.PRODUCT]: {
      label: 'Product',
      description: 'Manage epics, prioritize backlog, and plan initiatives',
      icon: '🎯',
      primaryAction: { path: '/portfolio', label: 'View Hierarchy' },
      secondaryAction: { path: '/portfolio/priority', label: 'Prioritize' },
      quickActions: [
        { icon: '🏗️', title: 'Hierarchy', description: 'Theme → Initiative → Epic → Feature', path: '/portfolio' },
        { icon: '⚡', title: 'Priority', description: 'WSJF scoring and backlog', path: '/portfolio/priority' },
        { icon: '🗓️', title: 'Roadmap', description: 'Timeline planning', path: '/portfolio/roadmap' },
      ]
    },
    [ROLES.DELIVERY]: {
      label: 'Delivery',
      description: 'Track feature progress, manage dependencies, and remove blockers',
      icon: '🚀',
      primaryAction: { path: '/portfolio/progress', label: 'View Progress' },
      secondaryAction: { path: '/portfolio', label: 'Manage Features' },
      quickActions: [
        { icon: '📋', title: 'Features', description: 'View and update feature status', path: '/portfolio' },
        { icon: '📈', title: 'Progress', description: 'Track delivery metrics', path: '/portfolio/progress' },
        { icon: '🔗', title: 'Dependencies', description: 'Manage blockers', path: '/portfolio' },
      ]
    }
  }

  const config = roleConfig[currentRole]

  const handleRoleChange = (e) => {
    setUserRole(e.target.value)
  }

  return (
    <div className="portfolio-page" data-theme={theme}>
      {/* Top Bar */}
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <div>
            <h1>Welcome, {currentUser?.name || 'User'}</h1>
            <p>Portfolio Planning Dashboard</p>
          </div>
        </div>

        <div className="role-selector">
          <label>View as:</label>
          <select value={currentRole} onChange={handleRoleChange}>
            <option value={ROLES.EXEC}>Executive</option>
            <option value={ROLES.PRODUCT}>Product</option>
            <option value={ROLES.DELIVERY}>Delivery</option>
          </select>
        </div>

        <div className="portfolio-topbar-actions">
          <button className="icon-button" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button className="icon-button" onClick={() => navigate('/projects')}>
            📋
          </button>
          <div className="user-chip" title={currentUser?.name}>
            {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
        </div>
      </div>

      {/* Role Welcome Banner */}
      <div className="role-welcome">
        <h2>{config.icon} {config.label} View</h2>
        <p>{config.description}</p>
      </div>

      {/* Quick Actions */}
      <div className="role-quick-actions">
        {config.quickActions.map((action, idx) => (
          <div 
            key={idx} 
            className="quick-action-card"
            onClick={() => navigate(action.path)}
          >
            <h3>
              <span className="quick-action-icon">{action.icon}</span>
              {action.title}
            </h3>
            <p>{action.description}</p>
          </div>
        ))}
      </div>

      {/* Primary Actions */}
      <div style={{ display: 'flex', gap: 12 }}>
        <button 
          className="add-entity-btn"
          onClick={() => navigate(config.primaryAction.path)}
        >
          {config.primaryAction.label}
        </button>
        <button 
          className="add-entity-btn secondary"
          onClick={() => navigate(config.secondaryAction.path)}
        >
          {config.secondaryAction.label}
        </button>
      </div>
    </div>
  )
}

export default RoleRouter
