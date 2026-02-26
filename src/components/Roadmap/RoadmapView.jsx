import React, { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useDraggable } from '@dnd-kit/core'
import usePortfolioStore from '../../store/usePortfolioStore'
import { useAuthStore, useThemeStore } from '../../store'
import { getQuartersBetween, getDefaultRoadmapRange, getTimelinePosition, parseDateInput, toLocalDateString } from '../../utils/dateUtils'
import './Roadmap.css'

const normalizeDateRange = (startDate, targetDate) => {
  const start = parseDateInput(startDate)
  const end = parseDateInput(targetDate)

  if (!start && !end) return null

  const normalizedStart = start || end
  const normalizedEnd = end || start || normalizedStart

  return {
    start: toLocalDateString(normalizedStart),
    end: toLocalDateString(normalizedEnd),
  }
}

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

  const assignedTeam = entity.owner || entity.team || entity.assignedTeam || ''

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
      {assignedTeam && <div className="tooltip-owner">👤 {assignedTeam}</div>}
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
      <div 
        className="timeline-bar-progress" 
        style={{ width: `${entity.progress || 0}%` }} 
      />
      <Tooltip entity={entity} visible={showTooltip && !isDragging} />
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
  
  const epicDateRange = normalizeDateRange(epic.startDate, epic.targetDate)
  let position = { left: 0, width: 0 }
  if (epicDateRange) {
    position = getTimelinePosition(
      epicDateRange.start,
      epicDateRange.end,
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
          {epicDateRange && (
            <TimelineBar
              entity={{
                ...epic,
                type: 'epic',
                progress: epic.progress,
              }}
              left={position.left}
              width={position.width}
              themeColor={themeColor}
            />
          )}
        </div>
      </div>

      {features.map(feature => {
        const featureDateRange = normalizeDateRange(feature.startDate, feature.targetDate)
        let featurePosition = { left: 0, width: 0 }
        if (featureDateRange) {
          featurePosition = getTimelinePosition(
            featureDateRange.start,
            featureDateRange.end,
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
              {featureDateRange && (
                <TimelineBar
                  entity={{
                    ...feature,
                    type: 'feature',
                    epicId: epic.id,
                    progress: featureProgress,
                  }}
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
  const [now, setNow] = useState(() => Date.now())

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

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now())
    }, 10 * 1000)
    return () => clearInterval(interval)
  }, [])
  
  // Subscribe to actual state for reactivity
  const themes = usePortfolioStore((state) => state.themes)
  const epics = usePortfolioStore((state) => state.epics)
  const features = usePortfolioStore((state) => state.features)
  const updateEpic = usePortfolioStore((state) => state.updateEpic)
  const updateFeature = usePortfolioStore((state) => state.updateFeature)
  const getEpicProgress = usePortfolioStore((state) => state.getEpicProgress)
  const loading = usePortfolioStore((state) => state.loading)
  const error = usePortfolioStore((state) => state.error)

  const [filter, setFilter] = useState('all') // 'all' | 'epics'

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }
    })
  )

  const getQuarterStart = (date) => {
    const month = date.getMonth()
    const quarterStartMonth = Math.floor(month / 3) * 3
    return new Date(date.getFullYear(), quarterStartMonth, 1)
  }

  const getQuarterEnd = (date) => {
    const month = date.getMonth()
    const quarterStartMonth = Math.floor(month / 3) * 3
    return new Date(date.getFullYear(), quarterStartMonth + 3, 0)
  }

  // Calculate timeline range (include data + current quarter)
  const { start: timelineStart, end: timelineEnd } = useMemo(() => {
    const defaultRange = getDefaultRoadmapRange()
    const nowDate = new Date(now)
    const dateValues = [...epics, ...features]
      .flatMap((item) => [item.startDate, item.targetDate])
      .map((value) => parseDateInput(value))
      .filter(Boolean)
      .concat(nowDate)

    if (dateValues.length === 0) {
      return defaultRange
    }

    const minDate = new Date(Math.min(...dateValues.map((date) => date.getTime())))
    const maxDate = new Date(Math.max(...dateValues.map((date) => date.getTime())))
    const dataStart = getQuarterStart(minDate)
    const dataEnd = getQuarterEnd(maxDate)

    return {
      start: dataStart < defaultRange.start ? dataStart : defaultRange.start,
      end: dataEnd > defaultRange.end ? dataEnd : defaultRange.end,
    }
  }, [epics, features, now])

  const quarters = useMemo(() => {
    return getQuartersBetween(
      timelineStart.toISOString(),
      timelineEnd.toISOString()
    )
  }, [timelineStart, timelineEnd])

  // Calculate today marker position
  const todayPosition = useMemo(() => {
    const nowDate = new Date(now)
    const totalDuration = timelineEnd - timelineStart
    if (!Number.isFinite(totalDuration) || totalDuration <= 0) return 0
    const elapsed = nowDate - timelineStart
    return Math.max(0, Math.min(100, (elapsed / totalDuration) * 100))
  }, [now, timelineStart, timelineEnd])

  const currentMonth = useMemo(
    () => new Date(now).toLocaleDateString('en-US', { month: 'short' }),
    [now]
  )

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
      const date = parseDateInput(dateStr)
      if (!date) return dateStr
      date.setDate(date.getDate() + daysDelta)
      return toLocalDateString(date)
    }

    const updates = {
      startDate: adjustDate(entityData.startDate),
      targetDate: adjustDate(entityData.targetDate),
    }

    switch (entityData.type) {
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
      epics: epics
        .filter(e => e.themeId === theme.id)
        .map(epic => ({
          ...epic,
          progress: getEpicProgress(epic.id)
        }))
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themes, epics, features, getEpicProgress])

  // Count total items
  const totalEpics = epics.length

  const navItems = [
    { path: '/portfolio', label: 'Hierarchy' },
    { path: '/portfolio/roadmap', label: 'Roadmap' },
    { path: '/portfolio/priority', label: 'Priority' },
    { path: '/portfolio/progress', label: 'Progress' },
    { path: '/portfolio/help', label: 'Help' },
  ]

  return (
    <div className="roadmap-page" data-theme={theme}>
      {/* Top Bar */}
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <div>
            <h1>Roadmap</h1>
            <p>{totalEpics} epics</p>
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
            </div>
          </div>
        </div>

        {error ? (
          <div className="roadmap-empty">
            <div className="empty-icon">⚠️</div>
            <h3>{error}</h3>
            <p>Refresh the page or retry your last action.</p>
          </div>
        ) : loading.portfolio && themes.length === 0 ? (
          <div className="roadmap-empty">
            <div className="empty-icon">⏳</div>
            <h3>Loading roadmap...</h3>
            <p>Fetching portfolio data.</p>
          </div>
        ) : groupedData.length === 0 || !groupedData.some(t => t.epics.length > 0) ? (
          <div className="roadmap-empty">
            <div className="empty-icon">📅</div>
            <h3>No items to display</h3>
            <p>Add epics or features with start and target dates to see them here.</p>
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
                    {theme.epics.length > 0 && (
                      <div className="theme-label">
                        <div className="theme-color" style={{ backgroundColor: theme.color }} />
                        <span>{theme.name}</span>
                      </div>
                    )}
                    
                    {theme.epics.map(epic => (
                      <EpicGroup
                        key={epic.id}
                        epic={epic}
                        themeColor={theme.color}
                        timelineStart={timelineStart}
                        timelineEnd={timelineEnd}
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
