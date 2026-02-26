import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuthStore, useThemeStore } from '../../store'
import usePortfolioStore from '../../store/usePortfolioStore'
import EntityModal from './EntityModal'
import './Portfolio.css'

const ThemeDetailsView = () => {
  const { themeId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser, logout } = useAuthStore()
  const { theme: uiTheme, toggleTheme } = useThemeStore()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const userMenuRef = useRef(null)

  const themes = usePortfolioStore((state) => state.themes)
  const epics = usePortfolioStore((state) => state.epics)
  const addEpic = usePortfolioStore((state) => state.addEpic)
  const updateEpic = usePortfolioStore((state) => state.updateEpic)
  const deleteEpic = usePortfolioStore((state) => state.deleteEpic)
  const getEpicProgress = usePortfolioStore((state) => state.getEpicProgress)
  const getThemeProgress = usePortfolioStore((state) => state.getThemeProgress)
  const loading = usePortfolioStore((state) => state.loading)
  const error = usePortfolioStore((state) => state.error)
  const clearError = usePortfolioStore((state) => state.clearError)
  const loadPortfolio = usePortfolioStore((state) => state.loadPortfolio)

  const [modalState, setModalState] = useState({
    isOpen: false,
    entity: null,
  })

  const numericThemeId = themeId ? Number(themeId) : null
  const activeTheme = themes.find((t) => t.id === numericThemeId)
  const themeEpics = epics.filter((e) => e.themeId === numericThemeId)
  const themeProgress = activeTheme ? getThemeProgress(activeTheme.id) : 0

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

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const openEpicModal = (entity = null) => {
    setModalState({ isOpen: true, entity })
  }

  const closeModal = () => {
    setModalState({ isOpen: false, entity: null })
  }

  const handleSave = (data) => {
    if (modalState.entity) {
      updateEpic(modalState.entity.id, data)
      return
    }
    addEpic(data)
  }

  const navItems = [
    { path: '/portfolio', label: 'Hierarchy' },
    { path: '/portfolio/roadmap', label: 'Roadmap' },
    { path: '/portfolio/priority', label: 'Priority' },
    { path: '/portfolio/progress', label: 'Progress' },
    { path: '/portfolio/help', label: 'Help' },
  ]

  const isHierarchyRoute =
    location.pathname === '/portfolio' || location.pathname.startsWith('/themes')

  return (
    <div className="portfolio-page" data-theme={uiTheme}>
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <button className="icon-button" onClick={() => navigate('/portfolio')}>
            ←
          </button>
          <div>
            <h1>{activeTheme?.name || 'Theme Details'}</h1>
            <p>
              {activeTheme
                ? `Progress: ${themeProgress}%`
                : 'Select a theme to view details'}
            </p>
          </div>
        </div>

        <nav className="portfolio-nav">
          {navItems.map((item) => {
            const isActive =
              item.path === '/portfolio'
                ? isHierarchyRoute
                : location.pathname === item.path
            return (
              <button
                key={item.path}
                className={`portfolio-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="portfolio-topbar-actions">
          <button className="icon-button" onClick={toggleTheme}>
            {uiTheme === 'dark' ? '☀️' : '🌙'}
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
                    <span className="user-dropdown-email">
                      {currentUser?.email || 'user@example.com'}
                    </span>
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

      <div className="hierarchy-container">
        <div className="hierarchy-header">
          <div>
            <h2>Epics in this Theme</h2>
          {activeTheme?.description && (
            <p className="entity-description-full">{activeTheme.description}</p>
          )}
          </div>
          <div className="hierarchy-actions">
            <button
              className="add-entity-btn"
              onClick={() => openEpicModal()}
              disabled={!activeTheme}
            >
              + Add Epic
            </button>
          </div>
        </div>

        {error ? (
          <div className="hierarchy-empty">
            <p>{error}</p>
            <button
              className="add-entity-btn secondary"
              onClick={() => {
                clearError()
                loadPortfolio()
              }}
            >
              Retry
            </button>
          </div>
        ) : loading.portfolio && themes.length === 0 ? (
          <div className="hierarchy-empty">
            <p>Loading theme...</p>
          </div>
        ) : !activeTheme ? (
          <div className="hierarchy-empty">
            <p>Theme not found. Return to hierarchy to pick a theme.</p>
            <button className="add-entity-btn secondary" onClick={() => navigate('/portfolio')}>
              Back to Hierarchy
            </button>
          </div>
        ) : themeEpics.length === 0 ? (
          <div className="hierarchy-empty">
            <p>No epics found for this theme yet.</p>
          </div>
        ) : (
          <div className="hierarchy-tree">
            {themeEpics.map((epic) => {
              const progress = getEpicProgress(epic.id)
              const statusKey = epic.status?.toLowerCase().replace(' ', '-') || 'planned'

              return (
                <div
                  key={`epic-${epic.id}`}
                  className="entity-row level-1 entity-row-clickable"
                >
                  <div
                    className="entity-row-header"
                    onClick={() => navigate(`/epics/${epic.id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        navigate(`/epics/${epic.id}`)
                      }
                    }}
                  >
                    <div className="entity-row-left">
                      <div className="entity-expand-spacer" />
                      <span className="entity-type-badge epic">epic</span>
                    </div>

                    <div className="entity-info">
                      <h3>{epic.name}</h3>
                      {epic.description && (
                        <p className="entity-description-full">{epic.description}</p>
                      )}
                    </div>

                    <div className="entity-meta">
                      <div className="entity-progress">
                        <div className="entity-progress-bar">
                          <span style={{ width: `${progress || 0}%` }} />
                        </div>
                        <span className="entity-progress-text">{progress || 0}%</span>
                      </div>

                      <span className={`entity-status status-${statusKey}`}>
                        {epic.status}
                      </span>

                      <div className="entity-meta-optional" />
                    </div>

                    <div className="entity-actions">
                      <button
                        className="entity-action-btn"
                        onClick={(event) => {
                          event.stopPropagation()
                          openEpicModal(epic)
                        }}
                        title="Edit"
                      >
                        ✎
                      </button>
                      <button
                        className="entity-action-btn danger"
                        onClick={(event) => {
                          event.stopPropagation()
                          deleteEpic(epic.id)
                        }}
                        title="Delete"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <EntityModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        entityType="epic"
        entity={modalState.entity}
        parentId={numericThemeId}
        onSave={handleSave}
      />
    </div>
  )
}

export default ThemeDetailsView
