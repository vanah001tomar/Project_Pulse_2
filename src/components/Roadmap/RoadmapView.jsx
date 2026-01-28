import React, { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useDraggable } from '@dnd-kit/core'
import usePortfolioStore from '../../store/usePortfolioStore'
import { useAuthStore, useThemeStore } from '../../store'
import { getQuartersBetween, getDefaultRoadmapRange, getTimelinePosition } from '../../utils/dateUtils'
import './Roadmap.css'

// Tooltip component for timeline bars
const Tooltip = ({ entity, visible }) => {
  if (!visible) return null
  
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Not set'
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <div className="timeline-tooltip">
      <div className="tooltip-header">
        <span className={`tooltip-type ${entity.type}`}>{entity.type}</span>
        <span className={`tooltip-status status-${entity.status?.toLowerCase().replace(' ', '-')}`}>
          {entity.status}
        </span>
      </div>
      <h4>{entity.name}</h4>
      <div className="tooltip-dates">
        <span>📅 {formatDate(entity.startDate)} → {formatDate(entity.targetDate)}</span>
      </div>
      <div className="tooltip-progress">
        <div className="tooltip-progress-bar">
          <div style={{ width: `${entity.progress || 0}%` }} />
        </div>
        <span>{entity.progress || 0}% complete</span>
      </div>
      {entity.owner && <div className="tooltip-owner">👤 {entity.owner}</div>}
    </div>
  )
}

// Draggable Timeline Bar with tooltip and click
const TimelineBar = ({ entity, left, width, themeColor, onBarClick }) => {
  const navigate = useNavigate()
  const [showTooltip, setShowTooltip] = useState(false)
  
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `bar-${entity.type}-${entity.id}`,
    data: { entity }
  })

  const statusKey = entity.status?.toLowerCase().replace(' ', '-') || 'planned'
  const barClass = `timeline-bar ${entity.type}-bar status-${statusKey} ${isDragging ? 'dragging' : ''}`

  const handleClick = (e) => {
    e.stopPropagation()
    if (entity.type === 'epic') {
      navigate(`/portfolio/epic/${entity.id}`)
    } else if (entity.type === 'feature' && entity.epicId) {
      navigate(`/portfolio/epic/${entity.epicId}`)
    } else if (onBarClick) {
      onBarClick(entity)
    }
  }

  // Get bar position style
  const getBarStyle = () => {
    return {
      left: `${left}%`,
      width: `${Math.max(width, 5)}%`,
    }
  }

  return (
    <div
      ref={setNodeRef}
      className={barClass}
      style={getBarStyle()}
      onClick={handleClick}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      {...listeners}
      {...attributes}
    >
      <span className="timeline-bar-label">{entity.name}</span>
      {entity.progress > 0 && (
        <div 
          className="timeline-bar-progress" 
          style={{ width: `${entity.progress}%` }} 
        />
      )}
      <Tooltip entity={entity} visible={showTooltip && !isDragging} />
    </div>
  )
}

// Collapsible Initiative Group
const InitiativeGroup = ({ 
  initiative, 
  epics, 
  themeColor, 
  timelineStart, 
  timelineEnd,
  defaultExpanded = true 
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  
  const hasValidDates = initiative.startDate && initiative.targetDate
  let position = { left: 0, width: 0 }
  if (hasValidDates) {
    position = getTimelinePosition(
      initiative.startDate,
      initiative.targetDate,
      timelineStart,
      timelineEnd
    )
  }

  return (
    <div className={`initiative-group ${isExpanded ? 'expanded' : 'collapsed'}`}>
      {/* Initiative Row */}
      <div className="roadmap-row initiative-row">
        <div className="row-sidebar">
          <button 
            className="expand-toggle"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? '▼' : '▶'}
          </button>
          {themeColor && (
            <div className="row-color" style={{ backgroundColor: themeColor }} />
          )}
          <div className="row-info">
            <h4>{initiative.name}</h4>
            <span className="row-meta">
              Initiative · {epics.length} epic{epics.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        <div className="row-timeline">
          {hasValidDates && (
            <TimelineBar
              entity={{ ...initiative, type: 'initiative' }}
              left={position.left}
              width={position.width}
              themeColor={themeColor}
            />
          )}
        </div>
      </div>

      {/* Epics and Features */}
      {isExpanded && epics.map(epic => (
        <EpicGroup 
          key={epic.id}
          epic={epic}
          themeColor={themeColor}
          timelineStart={timelineStart}
          timelineEnd={timelineEnd}
        />
      ))}
    </div>
  )
}

// Epic with its features
const EpicGroup = ({ epic, themeColor, timelineStart, timelineEnd }) => {
  // Subscribe to full features array, then filter with useMemo to avoid infinite loop
  const allFeatures = usePortfolioStore((state) => state.features)
  const features = useMemo(() => 
    allFeatures.filter(f => f.epicId === epic.id),
    [allFeatures, epic.id]
  )
  
  const hasValidDates = epic.startDate && epic.targetDate
  let position = { left: 0, width: 0 }
  if (hasValidDates) {
    position = getTimelinePosition(
      epic.startDate,
      epic.targetDate,
      timelineStart,
      timelineEnd
    )
  }

  return (
    <>
      <div className="roadmap-row epic-row">
        <div className="row-sidebar">
          <div className="row-indent level-1" />
          <div className="row-color-small" style={{ backgroundColor: themeColor }} />
          <div className="row-info">
            <h4>{epic.name}</h4>
            <span className="row-meta">Epic · {features.length} feature{features.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
        <div className="row-timeline">
          {hasValidDates && (
            <TimelineBar
              entity={{ ...epic, type: 'epic', progress: epic.progress }}
              left={position.left}
              width={position.width}
              themeColor={themeColor}
            />
          )}
        </div>
      </div>

      {features.map(feature => {
        const featureHasValidDates = feature.startDate && feature.targetDate
        let featurePosition = { left: 0, width: 0 }
        if (featureHasValidDates) {
          featurePosition = getTimelinePosition(
            feature.startDate,
            feature.targetDate,
            timelineStart,
            timelineEnd
          )
        }

        // Calculate feature progress based on status
        const featureProgress = feature.status === 'Done' ? 100 
          : feature.status === 'In Progress' ? 50 
          : 0

        return (
          <div key={feature.id} className="roadmap-row feature-row">
            <div className="row-sidebar">
              <div className="row-indent level-2" />
              <div className="row-info">
                <h4>{feature.name}</h4>
                <span className="row-meta">Feature</span>
              </div>
            </div>
            <div className="row-timeline">
              {featureHasValidDates && (
                <TimelineBar
                  entity={{ ...feature, type: 'feature', epicId: epic.id, progress: featureProgress }}
                  left={featurePosition.left}
                  width={featurePosition.width}
                  themeColor={themeColor}
                />
              )}
            </div>
          </div>
        )
      })}
    </>
  )
}

const RoadmapView = () => {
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
  
  // Subscribe to actual state for reactivity
  const themes = usePortfolioStore((state) => state.themes)
  const initiatives = usePortfolioStore((state) => state.initiatives)
  const epics = usePortfolioStore((state) => state.epics)
  const features = usePortfolioStore((state) => state.features)
  const updateInitiative = usePortfolioStore((state) => state.updateInitiative)
  const updateEpic = usePortfolioStore((state) => state.updateEpic)
  const updateFeature = usePortfolioStore((state) => state.updateFeature)
  const getInitiativeProgress = usePortfolioStore((state) => state.getInitiativeProgress)
  const getEpicProgress = usePortfolioStore((state) => state.getEpicProgress)

  const [filter, setFilter] = useState('all') // 'all' | 'initiatives' | 'epics'

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }
    })
  )

  // Calculate timeline range
  const { start: timelineStart, end: timelineEnd } = useMemo(() => {
    return getDefaultRoadmapRange()
  }, [])

  const quarters = useMemo(() => {
    return getQuartersBetween(
      timelineStart.toISOString(),
      timelineEnd.toISOString()
    )
  }, [timelineStart, timelineEnd])

  // Calculate today marker position
  const todayPosition = useMemo(() => {
    const now = new Date()
    const totalDuration = timelineEnd - timelineStart
    const elapsed = now - timelineStart
    return Math.max(0, Math.min(100, (elapsed / totalDuration) * 100))
  }, [timelineStart, timelineEnd])

  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'short' })

  const handleDragEnd = (event) => {
    const { active, delta } = event
    if (!active || !delta) return

    const entityData = active.data.current?.entity
    if (!entityData) return

    const daysPerPixel = 365 / 1000
    const daysDelta = Math.round(delta.x * daysPerPixel)

    if (daysDelta === 0) return

    const adjustDate = (dateStr) => {
      if (!dateStr) return dateStr
      const date = new Date(dateStr)
      date.setDate(date.getDate() + daysDelta)
      return date.toISOString().split('T')[0]
    }

    const updates = {
      startDate: adjustDate(entityData.startDate),
      targetDate: adjustDate(entityData.targetDate),
    }

    switch (entityData.type) {
      case 'initiative':
        updateInitiative(entityData.id, updates)
        break
      case 'epic':
        updateEpic(entityData.id, updates)
        break
      case 'feature':
        updateFeature(entityData.id, updates)
        break
      default:
        break
    }
  }

  // Build grouped data structure - depends on features for progress calculation
  const groupedData = useMemo(() => {
    return themes.map(theme => ({
      ...theme,
      initiatives: initiatives
        .filter(i => i.themeId === theme.id)
        .map(initiative => ({
          ...initiative,
          progress: getInitiativeProgress(initiative.id),
          epics: epics
            .filter(e => e.initiativeId === initiative.id)
            .map(epic => ({
              ...epic,
              progress: getEpicProgress(epic.id)
            }))
        }))
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themes, initiatives, epics, features, getInitiativeProgress, getEpicProgress])

  // Count total items
  const totalInitiatives = initiatives.length
  const totalEpics = epics.length

  const navItems = [
    { path: '/portfolio', label: 'Hierarchy' },
    { path: '/portfolio/roadmap', label: 'Roadmap' },
    { path: '/portfolio/priority', label: 'Priority' },
    { path: '/portfolio/progress', label: 'Progress' },
  ]

  return (
    <div className="roadmap-page" data-theme={theme}>
      {/* Top Bar */}
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <div>
            <h1>Roadmap</h1>
            <p>{totalInitiatives} initiatives · {totalEpics} epics</p>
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

      {/* Roadmap Container */}
      <div className="roadmap-container">
        <div className="roadmap-header">
          <h2>Timeline</h2>
          <div className="roadmap-controls">
            <div className="filter-toggle">
              <button 
                className={filter === 'all' ? 'active' : ''}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button 
                className={filter === 'initiatives' ? 'active' : ''}
                onClick={() => setFilter('initiatives')}
              >
                Initiatives Only
              </button>
            </div>
          </div>
        </div>

        {groupedData.length === 0 || !groupedData.some(t => t.initiatives.length > 0) ? (
          <div className="roadmap-empty">
            <div className="empty-icon">📅</div>
            <h3>No items to display</h3>
            <p>Add initiatives, epics, or features with start and target dates to see them here.</p>
          </div>
        ) : (
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <div className="roadmap-timeline">
              {/* Timeline Header */}
              <div className="timeline-header">
                <div className="timeline-sidebar-header">
                  <span>Items</span>
                </div>
                <div className="timeline-quarters">
                  {quarters.map((quarter, idx) => (
                    <div key={idx} className="timeline-quarter">
                      <div className="quarter-label">{quarter.label}</div>
                      <div className="quarter-months">
                        {quarter.months.map((month, mIdx) => (
                          <div 
                            key={mIdx} 
                            className={`quarter-month ${month === currentMonth ? 'current' : ''}`}
                          >
                            {month}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline Body */}
              <div className="timeline-body">
                {/* Today marker - contained within timeline area only */}
                <div className="today-marker-container">
                  <div 
                    className="today-marker" 
                    style={{ left: `${todayPosition}%` }}
                  >
                    <span className="today-label">Today</span>
                  </div>
                </div>

                {/* Grid lines */}
                <div className="timeline-grid-lines">
                  {quarters.map((_, idx) => (
                    <div key={idx} className="grid-line" />
                  ))}
                </div>

                {/* Theme Groups */}
                {groupedData.map(theme => (
                  <div key={theme.id} className="theme-group">
                    {theme.initiatives.length > 0 && (
                      <div className="theme-label">
                        <div className="theme-color" style={{ backgroundColor: theme.color }} />
                        <span>{theme.name}</span>
                      </div>
                    )}
                    
                    {theme.initiatives.map(initiative => (
                      <InitiativeGroup
                        key={initiative.id}
                        initiative={initiative}
                        epics={filter === 'initiatives' ? [] : initiative.epics}
                        themeColor={theme.color}
                        timelineStart={timelineStart}
                        timelineEnd={timelineEnd}
                        defaultExpanded={filter === 'all'}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </DndContext>
        )}

        {/* Legend */}
        <div className="roadmap-legend">
          <div className="legend-section">
            <span className="legend-title">Status:</span>
            <div className="legend-item">
              <div className="legend-color planned" />
              <span>Planned</span>
            </div>
            <div className="legend-item">
              <div className="legend-color in-progress" />
              <span>In Progress</span>
            </div>
            <div className="legend-item">
              <div className="legend-color done" />
              <span>Done</span>
            </div>
          </div>
          <div className="legend-section">
            <span className="legend-title">Tip:</span>
            <span className="legend-tip">Click on epics to view details. Drag bars to reschedule.</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoadmapView
