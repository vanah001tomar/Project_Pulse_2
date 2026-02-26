import React, { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import usePortfolioStore from '../../store/usePortfolioStore'
import { useAuthStore, useThemeStore } from '../../store'
import { groupByPriority } from '../../utils/wsjfCalculations'
import RankedBacklog from './RankedBacklog'
import PriorityHeatmap from './PriorityHeatmap'
import './Prioritization.css'

const PriorityView = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  const { epics, features } = usePortfolioStore()
  const loading = usePortfolioStore((state) => state.loading)
  const error = usePortfolioStore((state) => state.error)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const userMenuRef = useRef(null)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const [entityType, setEntityType] = useState('epics')

  const items = entityType === 'epics' ? epics : features
  const priorityGroups = groupByPriority(items)

  const handleItemClick = (item) => {
    // Could open edit modal or navigate to detail view
    console.log('Clicked item:', item)
  }

  const handleCellClick = (cellItems) => {
    // Could show a modal with the items in this cell
    console.log('Cell items:', cellItems)
  }

  const navItems = [
    { path: '/portfolio', label: 'Hierarchy' },
    { path: '/portfolio/roadmap', label: 'Roadmap' },
    { path: '/portfolio/priority', label: 'Priority' },
    { path: '/portfolio/progress', label: 'Progress' },
    { path: '/portfolio/help', label: 'Help' },
  ]

  return (
    <div className="priority-page" data-theme={theme}>
      {/* Top Bar */}
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <div>
            <h1>Priority</h1>
            <p>WSJF-based prioritization</p>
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
          <div className="entity-type-toggle">
            <button 
              className={entityType === 'epics' ? 'active' : ''}
              onClick={() => setEntityType('epics')}
            >
              Epics
            </button>
            <button 
              className={entityType === 'features' ? 'active' : ''}
              onClick={() => setEntityType('features')}
            >
              Features
            </button>
          </div>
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

      {error && (
        <div className="priority-summary">
          <p className="empty-state">{error}</p>
        </div>
      )}

      {/* Priority Summary */}
      <div className="priority-summary">
        <div className="priority-summary-card critical">
          <h4>Critical</h4>
          <span className="count">{priorityGroups.critical.length}</span>
        </div>
        <div className="priority-summary-card high">
          <h4>High</h4>
          <span className="count">{priorityGroups.high.length}</span>
        </div>
        <div className="priority-summary-card medium">
          <h4>Medium</h4>
          <span className="count">{priorityGroups.medium.length}</span>
        </div>
        <div className="priority-summary-card low">
          <h4>Low</h4>
          <span className="count">{priorityGroups.low.length}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="priority-content">
        {loading.portfolio && items.length === 0 ? (
          <p className="empty-state">Loading priorities...</p>
        ) : (
          <>
            <RankedBacklog 
              items={items} 
              entityType={entityType.slice(0, -1)} 
              onItemClick={handleItemClick}
            />
            <PriorityHeatmap 
              items={items} 
              onCellClick={handleCellClick}
            />
          </>
        )}
      </div>
    </div>
  )
}

export default PriorityView
