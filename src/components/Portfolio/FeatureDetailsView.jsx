import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuthStore, useThemeStore } from '../../store'
import usePortfolioStore, { STATUS } from '../../store/usePortfolioStore'
import './Portfolio.css'

const FeatureDetailsView = () => {
  const { featureId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser, logout } = useAuthStore()
  const { theme: uiTheme, toggleTheme } = useThemeStore()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const userMenuRef = useRef(null)

  const features = usePortfolioStore((state) => state.features)
  const epics = usePortfolioStore((state) => state.epics)
  const themes = usePortfolioStore((state) => state.themes)
  const updateFeature = usePortfolioStore((state) => state.updateFeature)
  const loading = usePortfolioStore((state) => state.loading)
  const error = usePortfolioStore((state) => state.error)
  const clearError = usePortfolioStore((state) => state.clearError)
  const loadPortfolio = usePortfolioStore((state) => state.loadPortfolio)

  const numericFeatureId = featureId ? Number(featureId) : null
  const activeFeature = features.find((feature) => feature.id === numericFeatureId)
  const parentEpic = activeFeature ? epics.find((epic) => epic.id === activeFeature.epicId) : null
  const parentTheme = parentEpic ? themes.find((theme) => theme.id === parentEpic.themeId) : null

  const [featureForm, setFeatureForm] = useState({
    name: '',
    description: '',
    status: STATUS.PLANNED,
    startDate: '',
    targetDate: '',
    owner: '',
    businessValue: 5,
    timeCriticality: 5,
    riskReduction: 5,
    effort: 3,
  })

  useEffect(() => {
    if (!activeFeature) return
    setFeatureForm({
      name: activeFeature.name || '',
      description: activeFeature.description || '',
      status: activeFeature.status || STATUS.PLANNED,
      startDate: activeFeature.startDate || '',
      targetDate: activeFeature.targetDate || '',
      owner: activeFeature.owner || '',
      businessValue: activeFeature.businessValue || 5,
      timeCriticality: activeFeature.timeCriticality || 5,
      riskReduction: activeFeature.riskReduction || 5,
      effort: activeFeature.effort || 3,
    })
  }, [activeFeature])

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

  const updateFeatureField = (field) => (event) => {
    const value = ['businessValue', 'timeCriticality', 'riskReduction', 'effort'].includes(field)
      ? parseInt(event.target.value, 10) || 1
      : event.target.value
    setFeatureForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = (event) => {
    event.preventDefault()
    if (!activeFeature) return
    const name = featureForm.name.trim()
    if (!name) return

    updateFeature(activeFeature.id, {
      name,
      description: featureForm.description.trim(),
      status: featureForm.status,
      startDate: featureForm.startDate || '',
      targetDate: featureForm.targetDate || '',
      owner: featureForm.owner || '',
      businessValue: featureForm.businessValue,
      timeCriticality: featureForm.timeCriticality,
      riskReduction: featureForm.riskReduction,
      effort: featureForm.effort,
    })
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

  const statusKey = activeFeature?.status?.toLowerCase().replace(' ', '-') || 'planned'

  return (
    <div className="portfolio-page" data-theme={uiTheme}>
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <button
            className="icon-button"
            onClick={() => navigate(parentEpic ? `/epics/${parentEpic.id}` : '/portfolio')}
          >
            ←
          </button>
          <div>
            <h1>{activeFeature?.name || 'Feature Details'}</h1>
            <p>{parentEpic?.name || 'Feature detail view'}</p>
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
                <div className="user-dropdown-divider" />
                <button className="user-dropdown-signout" onClick={handleLogout}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {error ? (
        <div className="hierarchy-container">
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
        </div>
      ) : loading.portfolio && features.length === 0 ? (
        <div className="hierarchy-container">
          <div className="hierarchy-empty">
            <p>Loading feature...</p>
          </div>
        </div>
      ) : !activeFeature ? (
        <div className="hierarchy-container">
          <div className="hierarchy-empty">
            <p>Feature not found. Return to the epic to select a feature.</p>
            <button
              className="add-entity-btn secondary"
              onClick={() => navigate(parentEpic ? `/epics/${parentEpic.id}` : '/portfolio')}
            >
              Back to Epic
            </button>
          </div>
        </div>
      ) : (
        <div className="hierarchy-container">
          <div className="hierarchy-header">
            <div>
              <h2>Feature Overview</h2>
              <p>{parentTheme ? `${parentTheme.name} → ${parentEpic?.name}` : parentEpic?.name}</p>
            </div>
            <div className="hierarchy-actions">
              <button
                className="add-entity-btn secondary"
                onClick={() => navigate(parentEpic ? `/epics/${parentEpic.id}` : '/portfolio')}
              >
                Back to Epic
              </button>
            </div>
          </div>

          <div className="feature-details-grid">
            <div className="feature-details-card">
              <h3>Details</h3>
              <div className="feature-details-list">
                <div>
                  Status: <span className={`entity-status status-${statusKey}`}>{activeFeature.status}</span>
                </div>
                <div>Owner: <span>{activeFeature.owner || 'Unassigned'}</span></div>
                <div>Start: <span>{activeFeature.startDate || 'TBD'}</span></div>
                <div>Target: <span>{activeFeature.targetDate || 'TBD'}</span></div>
                <div>Completed: <span>{activeFeature.completedDate || '—'}</span></div>
                <div>WSJF: <span>{activeFeature.wsjfScore ? activeFeature.wsjfScore.toFixed(2) : '—'}</span></div>
              </div>
              <div style={{ marginTop: '12px', fontSize: '13px', color: '#475569' }}>
                {activeFeature.description || 'No description available.'}
              </div>
            </div>

            <div className="feature-details-card">
              <h3>Edit Feature</h3>
              <form className="entity-modal-form" onSubmit={handleSave}>
                <div className="entity-modal-field">
                  <label>Name *</label>
                  <input
                    type="text"
                    value={featureForm.name}
                    onChange={updateFeatureField('name')}
                    placeholder="Feature name"
                    required
                  />
                </div>
                <div className="entity-modal-field">
                  <label>Description</label>
                  <textarea
                    rows={4}
                    value={featureForm.description}
                    onChange={updateFeatureField('description')}
                    placeholder="Describe the feature"
                  />
                </div>
                <div className="entity-modal-row">
                  <div className="entity-modal-field">
                    <label>Status</label>
                    <select value={featureForm.status} onChange={updateFeatureField('status')}>
                      <option value="Planned">Planned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>
                  <div className="entity-modal-field">
                    <label>Target Date</label>
                    <input
                      type="date"
                      value={featureForm.targetDate}
                      onChange={updateFeatureField('targetDate')}
                    />
                  </div>
                </div>
                <div className="entity-modal-row">
                  <div className="entity-modal-field">
                    <label>Start Date</label>
                    <input
                      type="date"
                      value={featureForm.startDate}
                      onChange={updateFeatureField('startDate')}
                    />
                  </div>
                  <div className="entity-modal-field">
                    <label>Owner</label>
                    <input
                      type="text"
                      value={featureForm.owner}
                      onChange={updateFeatureField('owner')}
                      placeholder="Team or person"
                    />
                  </div>
                </div>
                <div className="wsjf-section">
                  <h4>Priority Scoring (WSJF)</h4>
                  <div className="wsjf-grid">
                    <div className="wsjf-field">
                      <label>Business Value (1-10)</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={featureForm.businessValue}
                        onChange={updateFeatureField('businessValue')}
                      />
                    </div>
                    <div className="wsjf-field">
                      <label>Time Criticality (1-10)</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={featureForm.timeCriticality}
                        onChange={updateFeatureField('timeCriticality')}
                      />
                    </div>
                    <div className="wsjf-field">
                      <label>Risk Reduction (1-10)</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={featureForm.riskReduction}
                        onChange={updateFeatureField('riskReduction')}
                      />
                    </div>
                    <div className="wsjf-field">
                      <label>Effort (1-10)</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={featureForm.effort}
                        onChange={updateFeatureField('effort')}
                      />
                    </div>
                  </div>
                </div>
                <div className="entity-modal-actions">
                  <button type="submit" className="entity-modal-btn primary">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FeatureDetailsView
