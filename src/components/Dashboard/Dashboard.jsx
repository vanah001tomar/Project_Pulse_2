import React, { useMemo, useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore, useThemeStore } from '../../store'
import usePortfolioStore, { STATUS } from '../../store/usePortfolioStore'
import DependencyList from '../Dependencies/DependencyList'
import './Dashboard.css'

function Dashboard({ epicId, onBack }) {
  const navigate = useNavigate()
  
  // Zustand stores
  const { currentUser, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  
  // Subscribe to actual state arrays for proper reactivity
  const epics = usePortfolioStore((state) => state.epics)
  const features = usePortfolioStore((state) => state.features)
  const notes = usePortfolioStore((state) => state.notes)
  const suggestions = usePortfolioStore((state) => state.suggestions)
  const themes = usePortfolioStore((state) => state.themes)
  const activity = usePortfolioStore((state) => state.activity)
  
  // Get actions from store
  const addFeature = usePortfolioStore((state) => state.addFeature)
  const updateFeature = usePortfolioStore((state) => state.updateFeature)
  const deleteFeature = usePortfolioStore((state) => state.deleteFeature)
  const addNote = usePortfolioStore((state) => state.addNote)
  const addSuggestion = usePortfolioStore((state) => state.addSuggestion)
  const toggleSuggestionLike = usePortfolioStore((state) => state.toggleSuggestionLike)
  const getEpicProgress = usePortfolioStore((state) => state.getEpicProgress)
  const loadEpicDetails = usePortfolioStore((state) => state.loadEpicDetails)
  const loading = usePortfolioStore((state) => state.loading)
  const error = usePortfolioStore((state) => state.error)
  const clearError = usePortfolioStore((state) => state.clearError)

  // Derive data from subscribed state - these will now properly react to changes
  const activeEpic = useMemo(() => epics.find(e => e.id === epicId) || epics[0], [epicId, epics])
  const epicFeatures = useMemo(() => activeEpic ? features.filter(f => f.epicId === activeEpic.id) : [], [activeEpic, features])
  const epicNotes = useMemo(() => activeEpic ? notes.filter(n => n.epicId === activeEpic.id) : [], [activeEpic, notes])
  const epicSuggestions = useMemo(() => activeEpic ? suggestions.filter(s => s.epicId === activeEpic.id) : [], [activeEpic, suggestions])
  const parentTheme = useMemo(() => activeEpic ? themes.find(t => t.id === activeEpic.themeId) : null, [activeEpic, themes])

  // Local UI state
  const [suggestionForm, setSuggestionForm] = useState({
    title: '',
    detail: '',
    category: 'Other',
  })
  const [noteForm, setNoteForm] = useState({
    title: '',
    detail: '',
    category: 'Note',
  })
  const [featureFilter, setFeatureFilter] = useState('all')
  const [featureSort, setFeatureSort] = useState('wsjf')
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false)
  const [editingFeatureId, setEditingFeatureId] = useState(null)
  const [featureForm, setFeatureForm] = useState({
    name: '',
    description: '',
    status: 'Planned',
    targetDate: '',
    owner: '',
    businessValue: 5,
    timeCriticality: 5,
    riskReduction: 5,
    effort: 3,
  })
  const [showUserMenu, setShowUserMenu] = useState(false)
  const userMenuRef = useRef(null)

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

  useEffect(() => {
    if (activeEpic?.id) {
      loadEpicDetails(activeEpic.id)
    }
  }, [activeEpic?.id, loadEpicDetails])

  // Derived values
  const progressPercent = activeEpic ? getEpicProgress(activeEpic.id) : 0

  const overdueFeatures = epicFeatures.filter((feature) => {
    if (feature.status === STATUS.DONE) return false
    const due = new Date(feature.targetDate)
    return Number.isFinite(due.getTime()) && due < new Date()
  }).length

  const healthStatus = useMemo(() => {
    if (overdueFeatures > 0) return 'Delayed'
    if (progressPercent >= 80) return 'On Track'
    return 'At Risk'
  }, [progressPercent, overdueFeatures])

  const healthStatusClass = healthStatus.replace(/\s+/g, '-').toLowerCase()

  const featureTotal = epicFeatures.length
  const featureCompleted = epicFeatures.filter(
    (feature) => feature.status === STATUS.DONE
  ).length
  const featureInProgress = epicFeatures.filter(
    (feature) => feature.status === STATUS.IN_PROGRESS
  ).length

  const filteredFeatures = useMemo(() => {
    return epicFeatures
      .filter((feature) => {
        if (featureFilter === 'all') return true
        if (featureFilter === 'in-progress') return feature.status === STATUS.IN_PROGRESS
        if (featureFilter === 'done') return feature.status === STATUS.DONE
        if (featureFilter === 'planned') return feature.status === STATUS.PLANNED
        return true
      })
      .sort((a, b) => {
        if (featureSort === 'wsjf') return (b.wsjfScore || 0) - (a.wsjfScore || 0)
        if (featureSort === 'targetDate') return new Date(a.targetDate) - new Date(b.targetDate)
        return a.name.localeCompare(b.name)
      })
  }, [epicFeatures, featureFilter, featureSort])

  // Handlers
  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleSuggestionChange = (field) => (event) => {
    setSuggestionForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleSuggestionSubmit = (event) => {
    event.preventDefault()
    const title = suggestionForm.title.trim()
    const detail = suggestionForm.detail.trim()

    if (!title || !detail) return

    addSuggestion({
      epicId: activeEpic?.id,
      title,
      detail,
      category: suggestionForm.category || 'Other',
    })
    setSuggestionForm({ title: '', detail: '', category: 'Other' })
  }

  const handleNoteChange = (field) => (event) => {
    setNoteForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleNoteSubmit = (event) => {
    event.preventDefault()
    const title = noteForm.title.trim()
    const detail = noteForm.detail.trim()

    if (!title || !detail) return

    addNote({
      epicId: activeEpic?.id,
      title,
      detail,
      category: noteForm.category,
    })
    setNoteForm({ title: '', detail: '', category: 'Note' })
  }

  const updateFeatureField = (field) => (event) => {
    const value = ['businessValue', 'timeCriticality', 'riskReduction', 'effort'].includes(field)
      ? parseInt(event.target.value) || 1
      : event.target.value
    setFeatureForm((prev) => ({ ...prev, [field]: value }))
  }

  const openFeatureModal = (feature = null) => {
    if (feature) {
      setEditingFeatureId(feature.id)
      setFeatureForm({
        name: feature.name || '',
        description: feature.description || '',
        status: feature.status || STATUS.PLANNED,
        targetDate: feature.targetDate || '',
        owner: feature.owner || '',
        businessValue: feature.businessValue || 5,
        timeCriticality: feature.timeCriticality || 5,
        riskReduction: feature.riskReduction || 5,
        effort: feature.effort || 3,
      })
    } else {
      setEditingFeatureId(null)
      setFeatureForm({
        name: '',
        description: '',
        status: STATUS.PLANNED,
        targetDate: '',
        owner: '',
        businessValue: 5,
        timeCriticality: 5,
        riskReduction: 5,
        effort: 3,
      })
    }
    setIsFeatureModalOpen(true)
  }

  const closeFeatureModal = () => {
    setIsFeatureModalOpen(false)
    setEditingFeatureId(null)
    setFeatureForm({
      name: '',
      description: '',
      status: STATUS.PLANNED,
      targetDate: '',
      owner: '',
      businessValue: 5,
      timeCriticality: 5,
      riskReduction: 5,
      effort: 3,
    })
  }

  const handleDeleteFeature = (id) => {
    deleteFeature(id)
  }

  const handleSaveFeature = (event) => {
    event.preventDefault()
    const name = featureForm.name.trim()
    if (!name) return

    const data = {
      epicId: activeEpic?.id,
      name,
      description: featureForm.description.trim() || '',
      status: featureForm.status,
      targetDate: featureForm.targetDate || '',
      owner: featureForm.owner || '',
      businessValue: featureForm.businessValue,
      timeCriticality: featureForm.timeCriticality,
      riskReduction: featureForm.riskReduction,
      effort: featureForm.effort,
    }

    if (editingFeatureId) {
      updateFeature(editingFeatureId, data)
    } else {
      addFeature(data)
    }
    closeFeatureModal()
  }

  const getFeatureProgress = (feature) => {
    if (feature.status === STATUS.DONE) return 100
    if (feature.status === STATUS.IN_PROGRESS) return 50
    return 0
  }

  return (
    <div className="dashboard-page" data-theme={theme}>
      <header className="dashboard-topbar">
        <div className="topbar-left">
          {onBack ? (
            <button className="icon-button" onClick={onBack}>
              ←
            </button>
          ) : (
            <button className="icon-button" onClick={() => navigate('/portfolio')}>
              ←
            </button>
          )}
          <div>
            <h1>{activeEpic?.name || 'Epic Dashboard'}</h1>
            <p>{parentTheme?.name || 'Epic Detail View'}</p>
          </div>
        </div>
        <div className="topbar-search">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search features..." />
        </div>
        <div className="topbar-actions">
          <span className={`health-pill health-${healthStatusClass}`}>
            Health: {healthStatus}
          </span>
          <button className="icon-button" onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <div className="user-menu-container" ref={userMenuRef}>
            <button 
              className="user-chip" 
              onClick={() => setShowUserMenu(!showUserMenu)}
              title={currentUser?.name}
            >
              {currentUser?.name ? currentUser.name.charAt(0) : 'U'}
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
      </header>

      {error && (
        <section className="overview-card">
          <p className="empty-state">{error}</p>
          <button
            className="primary-button"
            onClick={() => {
              clearError()
              if (activeEpic?.id) loadEpicDetails(activeEpic.id)
            }}
          >
            Retry
          </button>
        </section>
      )}

      <section className="overview-card">
        <div className="overview-title">
          <h2>Epic Overview</h2>
          {activeEpic?.wsjfScore && (
            <span className="wsjf-badge">WSJF: {activeEpic.wsjfScore.toFixed(1)}</span>
          )}
        </div>
        <div className="overview-content">
          <div className="progress-ring">
            <div
              className="progress-ring-circle"
              style={{ '--progress': progressPercent }}
            >
              <span>{progressPercent}%</span>
            </div>
            <p>Overall Progress</p>
          </div>
          <div className="overview-metrics">
            <div className="metric-card">
              <span>Features</span>
              <p>
                {featureCompleted}/{featureTotal}
              </p>
            </div>
            <div className="metric-card">
              <span>In Progress</span>
              <p>{featureInProgress}</p>
            </div>
          </div>
          <div className="overview-description">
            <p>
              {activeEpic?.description || 'No description available.'}
            </p>
            <div className="overview-meta">
              <span>Owner:  {activeEpic?.owner || 'Unassigned'}</span>
              <span>Target: {activeEpic?.targetDate || 'TBD'}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="milestones-section">
        <div className="section-header-row">
          <div>
            <h2>Features</h2>
            <p>Track features and their completion status</p>
          </div>
          <button className="primary-button" onClick={() => openFeatureModal()}>
            + New Feature
          </button>
        </div>
        <div className="milestone-controls">
          <div className="filter-pill-group">
            <button
              className={`filter-pill ${featureFilter === 'all' ? 'active' : ''}`}
              onClick={() => setFeatureFilter('all')}
            >
              All
            </button>
            <button
              className={`filter-pill ${featureFilter === 'planned' ? 'active' : ''}`}
              onClick={() => setFeatureFilter('planned')}
            >
              Planned
            </button>
            <button
              className={`filter-pill ${featureFilter === 'in-progress' ? 'active' : ''}`}
              onClick={() => setFeatureFilter('in-progress')}
            >
              In Progress
            </button>
            <button
              className={`filter-pill ${featureFilter === 'done' ? 'active' : ''}`}
              onClick={() => setFeatureFilter('done')}
            >
              Done
            </button>
          </div>
          <div className="milestone-sort">
            <span>Sort:</span>
            <select
              value={featureSort}
              onChange={(event) => setFeatureSort(event.target.value)}
            >
              <option value="wsjf">Priority (WSJF)</option>
              <option value="targetDate">Target Date</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>
        <div className="milestone-cards">
          {loading.portfolio && features.length === 0 ? (
            <p className="empty-state">Loading features...</p>
          ) : filteredFeatures.length === 0 ? (
            <p className="empty-state">No features yet. Create your first feature to get started.</p>
          ) : (
            filteredFeatures.map((feature) => (
              <div
                key={feature.id}
                className="milestone-card milestone-card-clickable"
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/features/${feature.id}`)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    navigate(`/features/${feature.id}`)
                  }
                }}
              >
                <div className="milestone-card-top">
                  <div>
                    <h3>{feature.name}</h3>
                    <p>
                      {feature.targetDate ? `Due: ${feature.targetDate}` : 'No due date'} · {getFeatureProgress(feature)}% complete
                      {feature.wsjfScore && ` · WSJF: ${feature.wsjfScore.toFixed(1)}`}
                    </p>
                  </div>
                  <div className="milestone-card-actions">
                    <span
                      className={`status-chip status-${feature.status
                        .replace(/\s+/g, '-')
                        .toLowerCase()}`}
                    >
                      {feature.status}
                    </span>
                    <button
                      type="button"
                      className="icon-button-small"
                      onClick={(event) => {
                        event.stopPropagation()
                        openFeatureModal(feature)
                      }}
                      title="Edit feature"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      className="icon-button-small danger"
                      onClick={(event) => {
                        event.stopPropagation()
                        handleDeleteFeature(feature.id)
                      }}
                      title="Delete feature"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <div className="milestone-progress-bar">
                  <span style={{ width: `${getFeatureProgress(feature)}%` }} />
                </div>
                <p className="milestone-description">{feature.description || 'No description'}</p>
                {feature.owner && (
                  <p className="milestone-owner">Owner: {feature.owner}</p>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="dependencies-section-wrapper">
        <DependencyList epicId={activeEpic?.id} />
      </section>

      <section className="suggestions-section">
        <div className="section-header-row">
          <div>
            <h2>Feature Suggestions</h2>
            <p>Share your ideas and vote on features that matter</p>
          </div>
        </div>
        <div className="suggestions-grid">
          <div className="suggestion-form-card">
            <h3>Share Your Idea</h3>
            <p>Help us improve this epic</p>
            <form className="suggestion-form" onSubmit={handleSuggestionSubmit}>
              <label>
                Title *
                <input
                  type="text"
                  placeholder="What feature would you like to see?"
                  value={suggestionForm.title}
                  onChange={handleSuggestionChange('title')}
                />
              </label>
              <label>
                Description
                <textarea
                  placeholder="Tell us more about your idea... (optional)"
                  value={suggestionForm.detail}
                  onChange={handleSuggestionChange('detail')}
                  rows={4}
                />
              </label>
              <label>
                Category
                <select
                  value={suggestionForm.category}
                  onChange={handleSuggestionChange('category')}
                >
                  <option value="UX">UX</option>
                  <option value="Performance">Performance</option>
                  <option value="Integration">Integration</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <button type="submit">Submit Suggestion</button>
            </form>
          </div>
          <div className="suggestions-list-card">
            <div className="suggestions-header">
              <div>
                <h3>{epicSuggestions.length} Suggestions</h3>
                <span>{epicSuggestions.filter(s => s.likeCount >= 5).length} popular</span>
              </div>
              <div className="suggestions-sort">
                <span>Sort:</span>
                <select>
                  <option>Newest</option>
                  <option>Most liked</option>
                </select>
              </div>
            </div>
            <div className="suggestion-list">
              {loading.suggestions ? (
                <p className="empty-state">Loading suggestions...</p>
              ) : epicSuggestions.length === 0 ? (
                <p className="empty-state">No suggestions yet.</p>
              ) : (
                epicSuggestions.map((suggestion) => (
                  <div
                    key={suggestion.id}
                    className={`suggestion-card ${
                      suggestion.likeCount >= 5 ? 'highlight' : ''
                    }`}
                  >
                    <div className="suggestion-card-header">
                      <div>
                        <p className="suggestion-title">{suggestion.title}</p>
                        <div className="suggestion-tags">
                          <span className="suggestion-tag">
                            {suggestion.category || 'Other'}
                          </span>
                          <span className="suggestion-date">
                            {suggestion.createdAt}
                          </span>
                        </div>
                      </div>
                      {suggestion.likeCount >= 5 ? (
                        <span className="suggestion-badge">Popular</span>
                      ) : null}
                    </div>
                    <p className="suggestion-detail">{suggestion.detail}</p>
                    <div className="suggestion-divider" />
                    <div className="suggestion-footer">
                      <span className="suggestion-label">Feature suggestion</span>
                      <button
                        type="button"
                        className={`suggestion-like ${suggestion.liked ? 'liked' : ''}`}
                        onClick={() => toggleSuggestionLike(suggestion.id)}
                      >
                        {suggestion.likeCount} likes
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="activity-section">
        <div className="section-header-row">
          <div>
            <h2>Activity Snapshot</h2>
            <p>Recent project updates and changes</p>
          </div>
        </div>
        <div className="activity-list-card">
          {loading.activity ? (
            <p className="empty-state">Loading activity...</p>
          ) : activity.length === 0 ? (
            <p className="empty-state">No activity yet.</p>
          ) : activity.map((item) => {
            const text = item.text || ''
            let type = 'note'
            if (text.toLowerCase().includes('milestone')) type = 'milestone'
            if (text.toLowerCase().includes('deliverable')) type = 'deliverable'
            if (text.toLowerCase().includes('suggestion')) type = 'suggestion'
            if (text.toLowerCase().includes('like')) type = 'like'
            return (
              <div key={item.id} className={`activity-item ${type}`}>
                <div className="activity-icon">
                  {type === 'milestone' && '📌'}
                  {type === 'deliverable' && '✅'}
                  {type === 'suggestion' && '✚'}
                  {type === 'like' && '❤'}
                  {type === 'note' && '•'}
                </div>
                <div>
                  <p>{item.text}</p>
                  <span>{item.date}</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="notes-section">
        <div className="section-header-row">
          <div>
            <h2>Notes & Announcements</h2>
            <p>Epic notes and team announcements</p>
          </div>
        </div>
        <div className="notes-split">
          <div className="notes-editor-card">
            <h3>Editor</h3>
            <form className="notes-form" onSubmit={handleNoteSubmit}>
              <label className="notes-field">
                Title *
                <input
                  type="text"
                  placeholder="Add a short, clear title"
                  value={noteForm.title}
                  onChange={handleNoteChange('title')}
                  required
                />
              </label>
              <label className="notes-field">
                Category
                <select
                  value={noteForm.category}
                  onChange={handleNoteChange('category')}
                >
                  <option value="Note">Note</option>
                  <option value="Announcement">Announcement</option>
                </select>
              </label>
              <label className="notes-field">
                Message
                <textarea
                  rows={8}
                  placeholder="Share a note or announcement"
                  value={noteForm.detail}
                  onChange={handleNoteChange('detail')}
                />
              </label>
              <div className="notes-actions">
                <span className="notes-hint">
                  Tip: Use headings or bullet points for clarity.
                </span>
                <button type="submit">Post update</button>
              </div>
            </form>
          </div>
          <div className="notes-preview-card">
            <h3>Preview</h3>
            <div className="notes-preview">
              <p className="notes-preview-title">
                {noteForm.title || epicNotes[0]?.title || 'Epic Notes'}
              </p>
              <p className="notes-preview-body">
                {noteForm.detail ||
                  epicNotes[0]?.detail ||
                  'Share updates with your team. Your latest note will appear here.'}
              </p>
              <div className="notes-preview-meta">
                <span className="notes-tag">
                  {noteForm.category || epicNotes[0]?.category || 'Note'}
                </span>
                <span className="notes-date">
                  {noteForm.title || noteForm.detail
                    ? 'Draft'
                    : epicNotes[0]?.createdAt || 'Just now'}
                </span>
              </div>
            </div>
            <div className="notes-list">
              {loading.notes ? (
                <p className="empty-state">Loading notes...</p>
              ) : epicNotes.length === 0 ? (
                <p className="empty-state">No notes yet.</p>
              ) : (
                epicNotes.map((note) => (
                  <div key={note.id} className="notes-card">
                    <div>
                      <p className="notes-title">{note.title}</p>
                      <p className="notes-detail">{note.detail}</p>
                    </div>
                    <div className="notes-meta">
                      <span className="notes-tag">{note.category}</span>
                      <span className="notes-date">{note.createdAt}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {isFeatureModalOpen ? (
        <div className="dashboard-modal-overlay" onClick={closeFeatureModal}>
          <div
            className="dashboard-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>{editingFeatureId ? 'Edit Feature' : 'Create New Feature'}</h3>
            <form className="dashboard-modal-form" onSubmit={handleSaveFeature}>
              <label>
                Name *
                <input
                  type="text"
                  value={featureForm.name}
                  onChange={updateFeatureField('name')}
                  placeholder="Feature name"
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  rows={3}
                  value={featureForm.description}
                  onChange={updateFeatureField('description')}
                  placeholder="Describe the feature"
                />
              </label>
              <div className="form-row">
                <label>
                  Status
                  <select
                    value={featureForm.status}
                    onChange={updateFeatureField('status')}
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                  </select>
                </label>
                <label>
                  Target Date
                  <input
                    type="date"
                    value={featureForm.targetDate}
                    onChange={updateFeatureField('targetDate')}
                  />
                </label>
              </div>
              <label>
                Owner
                <input
                  type="text"
                  value={featureForm.owner}
                  onChange={updateFeatureField('owner')}
                  placeholder="Team or person"
                />
              </label>
              <div className="wsjf-section">
                <h4>Priority Scoring (WSJF)</h4>
                <div className="wsjf-grid">
                  <label>
                    Business Value (1-10)
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={featureForm.businessValue}
                      onChange={updateFeatureField('businessValue')}
                    />
                  </label>
                  <label>
                    Time Criticality (1-10)
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={featureForm.timeCriticality}
                      onChange={updateFeatureField('timeCriticality')}
                    />
                  </label>
                  <label>
                    Risk Reduction (1-10)
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={featureForm.riskReduction}
                      onChange={updateFeatureField('riskReduction')}
                    />
                  </label>
                  <label>
                    Effort (1-10)
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={featureForm.effort}
                      onChange={updateFeatureField('effort')}
                    />
                  </label>
                </div>
              </div>
              <div className="dashboard-modal-actions">
                <button type="submit" className="dashboard-modal-primary">
                  {editingFeatureId ? 'Save Changes' : 'Create Feature'}
                </button>
                <button
                  type="button"
                  className="dashboard-modal-secondary"
                  onClick={closeFeatureModal}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Dashboard
