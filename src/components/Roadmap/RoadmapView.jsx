import React, { useState, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useDraggable } from '@dnd-kit/core'
import usePortfolioStore from '../../store/usePortfolioStore'
import { useAuthStore, useThemeStore } from '../../store'
import { getQuartersBetween, getDefaultRoadmapRange, getTimelinePosition } from '../../utils/dateUtils'
import './Roadmap.css'

// Draggable Timeline Bar
const TimelineBar = ({ entity, left, width, color, level }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `bar-${entity.type}-${entity.id}`,
    data: { entity }
  })

  const statusKey = entity.status?.toLowerCase().replace(' ', '-') || 'planned'
  const barClass = `timeline-bar ${entity.type}-bar status-${statusKey} ${isDragging ? 'dragging' : ''}`

  return (
    <div
      ref={setNodeRef}
      className={barClass}
      style={{
        left: `${left}%`,
        width: `${Math.max(width, 5)}%`,
        backgroundColor: color || undefined,
      }}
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
    </div>
  )
}

// Roadmap Row
const RoadmapRow = ({ entity, level, timelineStart, timelineEnd, themeColor }) => {
  const hasValidDates = entity.startDate && entity.targetDate

  let position = { left: 0, width: 0 }
  if (hasValidDates) {
    position = getTimelinePosition(
      entity.startDate,
      entity.targetDate,
      timelineStart,
      timelineEnd
    )
  }

  const rowClass = `roadmap-row ${entity.type}-row`

  return (
    <div className={rowClass}>
      <div className="row-sidebar">
        <div className={`row-indent level-${level}`} />
        {themeColor && (
          <div className="row-color" style={{ backgroundColor: themeColor }} />
        )}
        <div className="row-info">
          <h4>{entity.name}</h4>
          <span>{entity.type}</span>
        </div>
      </div>
      <div className="row-timeline">
        {hasValidDates && (
          <TimelineBar
            entity={entity}
            left={position.left}
            width={position.width}
            color={themeColor}
            level={level}
          />
        )}
      </div>
    </div>
  )
}

const RoadmapView = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  const { 
    getHierarchyTree, 
    updateInitiative, 
    updateEpic, 
    updateFeature 
  } = usePortfolioStore()

  const [zoomLevel, setZoomLevel] = useState('quarter') // 'month' | 'quarter'

  const hierarchyData = getHierarchyTree()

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

  // Get current month
  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'short' })

  const handleDragEnd = (event) => {
    const { active, delta } = event
    if (!active || !delta) return

    const entityData = active.data.current?.entity
    if (!entityData) return

    // Calculate date change based on drag distance
    // This is a simplified version - in production you'd want more precise calculation
    const daysPerPixel = 365 / 1000 // Approximate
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

  // Flatten hierarchy for roadmap rows
  const roadmapRows = useMemo(() => {
    const rows = []
    
    hierarchyData.forEach(theme => {
      // Don't show theme as a bar (themes don't have dates)
      theme.children?.forEach(initiative => {
        rows.push({ ...initiative, level: 0, themeColor: theme.color })
        
        initiative.children?.forEach(epic => {
          rows.push({ ...epic, level: 1, themeColor: theme.color })
          
          epic.children?.forEach(feature => {
            rows.push({ ...feature, level: 2, themeColor: theme.color })
          })
        })
      })
    })
    
    return rows
  }, [hierarchyData])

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
            <p>Timeline view of initiatives, epics, and features</p>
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
          <div className="user-chip" title={currentUser?.name}>
            {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <button className="icon-button" onClick={logout}>
            🚪
          </button>
        </div>
      </div>

      {/* Roadmap Container */}
      <div className="roadmap-container">
        <div className="roadmap-header">
          <h2>Timeline</h2>
          <div className="roadmap-controls">
            <div className="roadmap-zoom">
              <button 
                className={zoomLevel === 'month' ? 'active' : ''}
                onClick={() => setZoomLevel('month')}
              >
                Month
              </button>
              <button 
                className={zoomLevel === 'quarter' ? 'active' : ''}
                onClick={() => setZoomLevel('quarter')}
              >
                Quarter
              </button>
            </div>
          </div>
        </div>

        {roadmapRows.length === 0 ? (
          <div className="roadmap-empty">
            <p>No items with dates yet. Add initiatives, epics, or features with start and target dates to see them here.</p>
          </div>
        ) : (
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <div className="roadmap-timeline">
              {/* Timeline Header */}
              <div className="timeline-header">
                <div className="timeline-sidebar-header">Item</div>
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
                {/* Today marker */}
                <div 
                  className="today-marker" 
                  style={{ left: `calc(250px + ${todayPosition}% * (100% - 250px) / 100)` }}
                />

                {/* Grid lines */}
                <div className="timeline-grid-lines">
                  {quarters.map((_, idx) => (
                    <div key={idx} className="grid-line" />
                  ))}
                </div>

                {/* Rows */}
                {roadmapRows.map((row, idx) => (
                  <RoadmapRow
                    key={`${row.type}-${row.id}`}
                    entity={row}
                    level={row.level}
                    timelineStart={timelineStart}
                    timelineEnd={timelineEnd}
                    themeColor={row.themeColor}
                  />
                ))}
              </div>
            </div>
          </DndContext>
        )}

        {/* Legend */}
        <div className="roadmap-legend">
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
      </div>
    </div>
  )
}

export default RoadmapView
