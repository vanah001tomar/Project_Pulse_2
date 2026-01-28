import React, { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import usePortfolioStore from '../../store/usePortfolioStore'
import { useAuthStore, useThemeStore } from '../../store'
import HierarchyTree from './HierarchyTree'
import EntityModal from './EntityModal'
import './Portfolio.css'

const PortfolioView = () => {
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

  const { 
    addTheme, updateTheme,
    addInitiative, updateInitiative,
    addEpic, updateEpic,
    addFeature, updateFeature,
    getOverallProgress
  } = usePortfolioStore()

  // Modal state
  const [modalState, setModalState] = useState({
    isOpen: false,
    entityType: 'theme',
    entity: null,
    parentId: null
  })

  const handleAddChild = (parentType, parentId) => {
    let childType = 'theme'
    if (parentType === 'theme') childType = 'initiative'
    else if (parentType === 'initiative') childType = 'epic'
    else if (parentType === 'epic') childType = 'feature'

    setModalState({
      isOpen: true,
      entityType: childType,
      entity: null,
      parentId
    })
  }

  const handleEdit = (entity) => {
    setModalState({
      isOpen: true,
      entityType: entity.type,
      entity,
      parentId: entity.themeId || entity.initiativeId || entity.epicId || null
    })
  }

  const handleSave = (data) => {
    const { entityType, entity } = modalState
    const isEditing = !!entity

    switch (entityType) {
      case 'theme':
        isEditing ? updateTheme(entity.id, data) : addTheme(data)
        break
      case 'initiative':
        isEditing ? updateInitiative(entity.id, data) : addInitiative(data)
        break
      case 'epic':
        isEditing ? updateEpic(entity.id, data) : addEpic(data)
        break
      case 'feature':
        isEditing ? updateFeature(entity.id, data) : addFeature(data)
        break
      default:
        break
    }
  }

  const closeModal = () => {
    setModalState({ isOpen: false, entityType: 'theme', entity: null, parentId: null })
  }

  const overallProgress = getOverallProgress()

  const navItems = [
    { path: '/portfolio', label: 'Hierarchy' },
    { path: '/portfolio/roadmap', label: 'Roadmap' },
    { path: '/portfolio/priority', label: 'Priority' },
    { path: '/portfolio/progress', label: 'Progress' },
  ]

  return (
    <div className="portfolio-page" data-theme={theme}>
      {/* Top Bar */}
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <div>
            <h1>Portfolio</h1>
            <p>Overall Progress: {overallProgress}%</p>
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

      {/* Hierarchy View */}
      <div className="hierarchy-container">
        <div className="hierarchy-header">
          <h2>Strategic Hierarchy</h2>
          <div className="hierarchy-actions">
            <button 
              className="add-entity-btn"
              onClick={() => handleAddChild(null, null)}
            >
              + Add Theme
            </button>
          </div>
        </div>

        <HierarchyTree 
          onEdit={handleEdit}
          onAddChild={handleAddChild}
        />
      </div>

      {/* Entity Modal */}
      <EntityModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        entityType={modalState.entityType}
        entity={modalState.entity}
        parentId={modalState.parentId}
        onSave={handleSave}
      />
    </div>
  )
}

export default PortfolioView
