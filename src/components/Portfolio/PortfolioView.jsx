import React, { useState } from 'react'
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
          <button className="icon-button" onClick={() => navigate('/projects')}>
            📋
          </button>
          <div className="user-chip" title={currentUser?.name}>
            {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <button className="icon-button" onClick={logout}>
            🚪
          </button>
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
