import React, { useMemo, useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import usePortfolioStore from '../../store/usePortfolioStore'
import { useAuthStore, useThemeStore } from '../../store'
import { STATUS } from '../../constants/statusFlow'
import { getExpectedProgress } from '../../utils/progressCalculations'
import './ProgressDashboard.css'

const ProgressDashboard = () => {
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
  
  // Subscribe to state directly for reactivity
  const epics = usePortfolioStore((state) => state.epics)
  const features = usePortfolioStore((state) => state.features)
  const getEpicProgress = usePortfolioStore((state) => state.getEpicProgress)
  const getEntityHealth = usePortfolioStore((state) => state.getEntityHealth)
  const getOverallProgress = usePortfolioStore((state) => state.getOverallProgress)
  const loading = usePortfolioStore((state) => state.loading)
  const error = usePortfolioStore((state) => state.error)

  // Overall progress for header
  const overallProgress = useMemo(() => getOverallProgress(), [getOverallProgress])

  // Get health data for epics - depends on features for progress calculation
  const healthData = useMemo(() => {
    const result = epics.map(epic => ({
      ...epic,
      progress: getEpicProgress(epic.id),
      health: getEntityHealth('epic', epic.id),
      expected: getExpectedProgress(epic.startDate, epic.targetDate),
    })).sort((a, b) => {
      // Sort by health: blocked first, then at-risk, then on-track
      const order = { blocked: 0, 'at-risk': 1, 'on-track': 2 }
      return (order[a.health] || 2) - (order[b.health] || 2)
    }).slice(0, 8)
    return result
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [epics, features, getEpicProgress, getEntityHealth])

  // Velocity data - features completed per month (last 6 months)
  const velocityData = useMemo(() => {
    const now = new Date()
    const months = []
    
    // Generate last 6 months
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)
      
      // Count features completed in this month
      const completedInMonth = features.filter(f => {
        if (!f.completedDate) return false
        const completed = new Date(f.completedDate)
        return completed >= monthDate && completed <= monthEnd
      }).length
      
      months.push({
        label: monthDate.toLocaleDateString('en-US', { month: 'short' }),
        year: monthDate.getFullYear(),
        count: completedInMonth,
        isCurrent: i === 0
      })
    }
    
    const maxCount = Math.max(...months.map(m => m.count), 1)
    const totalCompleted = months.reduce((sum, m) => sum + m.count, 0)
    const avgVelocity = totalCompleted > 0 ? (totalCompleted / 6).toFixed(1) : 0
    
    return { months, maxCount, totalCompleted, avgVelocity }
  }, [features])

  // Burndown data - work remaining over time
  const burndownData = useMemo(() => {
    const totalFeatures = features.length
    if (totalFeatures === 0) return null
    
    // Find date range
    const now = new Date()
    let earliestStart = now
    let latestTarget = now
    
    features.forEach(f => {
      if (f.startDate) {
        const start = new Date(f.startDate)
        if (start < earliestStart) earliestStart = start
      }
      if (f.targetDate) {
        const target = new Date(f.targetDate)
        if (target > latestTarget) latestTarget = target
      }
    })
    
    // Ensure we have a reasonable range (at least 2 months)
    const minDuration = 60 * 24 * 60 * 60 * 1000 // 60 days
    if (latestTarget - earliestStart < minDuration) {
      latestTarget = new Date(earliestStart.getTime() + minDuration)
    }
    
    // Generate data points (monthly)
    const points = []
    const totalDuration = latestTarget - earliestStart
    const numPoints = Math.min(8, Math.max(4, Math.ceil(totalDuration / (30 * 24 * 60 * 60 * 1000))))
    
    for (let i = 0; i <= numPoints; i++) {
      const pointDate = new Date(earliestStart.getTime() + (totalDuration * i / numPoints))
      
      // Ideal: linear from total to 0
      const idealRemaining = Math.round(totalFeatures * (1 - i / numPoints))
      
      // Actual: count features completed by this date
      const completedByDate = features.filter(f => {
        if (!f.completedDate) return false
        return new Date(f.completedDate) <= pointDate
      }).length
      const actualRemaining = totalFeatures - completedByDate
      
      points.push({
        date: pointDate,
        label: pointDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        ideal: idealRemaining,
        actual: actualRemaining,
        isPast: pointDate <= now,
        isCurrent: false
      })
    }
    
    // Add "now" point if it's not already at a point position
    const nowPosition = (now - earliestStart) / totalDuration
    if (nowPosition > 0 && nowPosition < 1) {
      const nowCompletedByDate = features.filter(f => {
        if (!f.completedDate) return false
        return new Date(f.completedDate) <= now
      }).length
      const nowActualRemaining = totalFeatures - nowCompletedByDate
      const nowIdeal = Math.round(totalFeatures * (1 - nowPosition))
      
      // Insert the "now" point at the correct position
      const insertIndex = points.findIndex(p => p.date > now)
      if (insertIndex > 0) {
        points.splice(insertIndex, 0, {
          date: now,
          label: 'Now',
          ideal: nowIdeal,
          actual: nowActualRemaining,
          isPast: true,
          isCurrent: true
        })
      }
    }
    
    // Calculate current status
    const currentCompleted = features.filter(f => f.status === STATUS.DONE).length
    const currentRemaining = totalFeatures - currentCompleted
    const progressPct = Math.round((currentCompleted / totalFeatures) * 100)
    
    // Determine if ahead or behind
    const nowProgress = (now - earliestStart) / totalDuration
    const expectedCompleted = Math.round(totalFeatures * nowProgress)
    const status = currentCompleted >= expectedCompleted ? 'ahead' : 'behind'
    const diff = Math.abs(currentCompleted - expectedCompleted)
    
    return {
      points,
      totalFeatures,
      currentRemaining,
      currentCompleted,
      progressPct,
      status,
      diff,
      startDate: earliestStart,
      endDate: latestTarget
    }
  }, [features])

  // Delivery insights - actionable data about feature delivery
  const deliveryInsights = useMemo(() => {
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
    
    // Categorize features
    const overdue = features.filter(f => {
      if (f.status === STATUS.DONE) return false
      if (!f.targetDate) return false
      return new Date(f.targetDate) < now
    })
    
    const dueSoon = features.filter(f => {
      if (f.status === STATUS.DONE) return false
      if (!f.targetDate) return false
      const target = new Date(f.targetDate)
      return target >= now && target <= thirtyDaysFromNow
    })
    
    const recentlyCompleted = features.filter(f => {
      if (f.status !== STATUS.DONE) return false
      if (!f.completedDate) return false
      return new Date(f.completedDate) >= thirtyDaysAgo
    })
    
    const noTargetDate = features.filter(f => !f.targetDate && f.status !== STATUS.DONE)
    
    // Calculate on-time delivery rate
    const completedWithDates = features.filter(f => 
      f.status === STATUS.DONE && f.targetDate && f.completedDate
    )
    const onTimeDeliveries = completedWithDates.filter(f => 
      new Date(f.completedDate) <= new Date(f.targetDate)
    )
    const onTimeRate = completedWithDates.length > 0 
      ? Math.round((onTimeDeliveries.length / completedWithDates.length) * 100)
      : null
    
    // Upcoming deadlines (next 3 months, grouped by month)
    const upcomingByMonth = []
    for (let i = 0; i < 3; i++) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() + i, 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + i + 1, 0)
      const monthFeatures = features.filter(f => {
        if (f.status === STATUS.DONE) return false
        if (!f.targetDate) return false
        const target = new Date(f.targetDate)
        return target >= monthStart && target <= monthEnd
      })
      if (monthFeatures.length > 0 || i === 0) {
        upcomingByMonth.push({
          month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          features: monthFeatures,
          count: monthFeatures.length,
          isCurrent: i === 0
        })
      }
    }
    
    return {
      overdue,
      dueSoon,
      recentlyCompleted,
      noTargetDate,
      onTimeRate,
      upcomingByMonth,
      totalPending: features.filter(f => f.status !== STATUS.DONE).length
    }
  }, [features])

  const navItems = [
    { path: '/portfolio', label: 'Hierarchy' },
    { path: '/portfolio/roadmap', label: 'Roadmap' },
    { path: '/portfolio/priority', label: 'Priority' },
    { path: '/portfolio/progress', label: 'Progress' },
    { path: '/portfolio/help', label: 'Help' },
  ]

  return (
    <div className="progress-page" data-theme={theme}>
      {/* Top Bar */}
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <div>
            <h1>Progress</h1>
            <p>Overall: {overallProgress}% complete</p>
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

      {error && (
        <div className="charts-row">
          <div className="chart-card">
            <div className="chart-empty">
              <span className="empty-icon">⚠️</span>
              <p>{error}</p>
              <span className="empty-hint">Refresh to try again.</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Content - Charts Row */}
      <div className="charts-row">
        {/* Velocity Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Delivery Velocity</h3>
            <p className="chart-subtitle">Features completed per month</p>
          </div>
          
          {loading.portfolio && features.length === 0 ? (
            <div className="chart-empty">
              <span className="empty-icon">⏳</span>
              <p>Loading velocity data...</p>
            </div>
          ) : velocityData.totalCompleted === 0 ? (
            <div className="chart-empty">
              <span className="empty-icon">📊</span>
              <p>No completed features yet</p>
              <span className="empty-hint">Mark features as Done to see velocity data</span>
            </div>
          ) : (
            <>
              <div className="velocity-chart">
                <div className="chart-y-axis">
                  <span>{velocityData.maxCount}</span>
                  <span>{Math.round(velocityData.maxCount / 2)}</span>
                  <span>0</span>
                </div>
                <div className="chart-bars-container">
                  {velocityData.months.map((month, idx) => (
                    <div key={idx} className={`velocity-bar-group ${month.isCurrent ? 'current' : ''}`}>
                      <div 
                        className="velocity-bar"
                        style={{ height: `${(month.count / velocityData.maxCount) * 100}%` }}
                        title={`${month.label}: ${month.count} feature${month.count !== 1 ? 's' : ''}`}
                      >
                        {month.count > 0 && <span className="bar-value">{month.count}</span>}
                      </div>
                      <span className="bar-label">{month.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="velocity-summary">
                <div className="velocity-stat">
                  <span className="stat-value">{velocityData.totalCompleted}</span>
                  <span className="stat-label">Total (6 months)</span>
                </div>
                <div className="velocity-stat">
                  <span className="stat-value">{velocityData.avgVelocity}</span>
                  <span className="stat-label">Avg per month</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Burndown Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Burndown</h3>
            <p className="chart-subtitle">Remaining work over time</p>
          </div>
          
          {loading.portfolio && features.length === 0 ? (
            <div className="chart-empty">
              <span className="empty-icon">⏳</span>
              <p>Loading burndown...</p>
            </div>
          ) : !burndownData ? (
            <div className="chart-empty">
              <span className="empty-icon">📉</span>
              <p>No features to track</p>
              <span className="empty-hint">Add features with start and target dates</span>
            </div>
          ) : (
            <>
              <div className="burndown-chart">
                <svg className="burndown-svg" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet">
                  {/* Grid lines */}
                  <g className="grid-lines">
                    {[0, 25, 50, 75, 100].map(pct => (
                      <line 
                        key={pct}
                        x1="50" 
                        y1={20 + (160 * pct / 100)} 
                        x2="380" 
                        y2={20 + (160 * pct / 100)}
                        stroke="currentColor"
                        strokeOpacity="0.1"
                      />
                    ))}
                  </g>
                  
                  {/* Y-axis labels */}
                  <g className="y-labels">
                    <text x="45" y="25" textAnchor="end" fontSize="10" fill="currentColor" opacity="0.6">
                      {burndownData.totalFeatures}
                    </text>
                    <text x="45" y="100" textAnchor="end" fontSize="10" fill="currentColor" opacity="0.6">
                      {Math.round(burndownData.totalFeatures / 2)}
                    </text>
                    <text x="45" y="180" textAnchor="end" fontSize="10" fill="currentColor" opacity="0.6">
                      0
                    </text>
                  </g>
                  
                  {/* Ideal line (dashed) */}
                  <polyline
                    className="ideal-line"
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="2"
                    strokeDasharray="6,4"
                    points={burndownData.points.map((p, i) => {
                      const x = 50 + (330 * i / (burndownData.points.length - 1))
                      const y = 20 + (160 * (1 - p.ideal / burndownData.totalFeatures))
                      return `${x},${y}`
                    }).join(' ')}
                  />
                  
                  {/* Actual line (solid) */}
                  <polyline
                    className="actual-line"
                    fill="none"
                    stroke={burndownData.status === 'ahead' ? '#10b981' : '#f59e0b'}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={burndownData.points.filter(p => p.isPast).map((p, i, arr) => {
                      const x = 50 + (330 * burndownData.points.indexOf(p) / (burndownData.points.length - 1))
                      const y = 20 + (160 * (1 - p.actual / burndownData.totalFeatures))
                      return `${x},${y}`
                    }).join(' ')}
                  />
                  
                  {/* Data points */}
                  {burndownData.points.filter(p => p.isPast).map((p, i) => {
                    const x = 50 + (330 * burndownData.points.indexOf(p) / (burndownData.points.length - 1))
                    const y = 20 + (160 * (1 - p.actual / burndownData.totalFeatures))
                    return (
                      <circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={p.isCurrent ? 6 : 4}
                        fill={burndownData.status === 'ahead' ? '#10b981' : '#f59e0b'}
                        className={p.isCurrent ? 'current-point' : ''}
                      />
                    )
                  })}
                  
                  {/* X-axis labels */}
                  <g className="x-labels">
                    {burndownData.points.filter((_, i) => i === 0 || i === burndownData.points.length - 1 || i === Math.floor(burndownData.points.length / 2)).map((p, i) => {
                      const idx = burndownData.points.indexOf(p)
                      const x = 50 + (330 * idx / (burndownData.points.length - 1))
                      return (
                        <text key={i} x={x} y="195" textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.6">
                          {p.label}
                        </text>
                      )
                    })}
                  </g>
                </svg>
              </div>
              
              <div className="burndown-summary">
                <div className="burndown-stat">
                  <span className="stat-value">{burndownData.currentRemaining}</span>
                  <span className="stat-label">Remaining</span>
                </div>
                <div className="burndown-stat">
                  <span className="stat-value">{burndownData.currentCompleted}</span>
                  <span className="stat-label">Completed</span>
                </div>
                <div className={`burndown-status ${burndownData.status}`}>
                  <span className="status-icon">{burndownData.status === 'ahead' ? '✓' : '⚠'}</span>
                  <span className="status-text">
                    {burndownData.diff === 0 ? 'On track' : 
                      `${burndownData.diff} ${burndownData.status === 'ahead' ? 'ahead' : 'behind'}`}
                  </span>
                </div>
              </div>
              
              <div className="burndown-legend">
                <div className="legend-item">
                  <span className="legend-line dashed"></span>
                  <span>Ideal</span>
                </div>
                <div className="legend-item">
                  <span className="legend-line solid"></span>
                  <span>Actual</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Secondary Content - Health & Delivery Insights */}
      <div className="progress-content">
        {/* Health Indicators */}
        <div className="health-indicators">
          <div className="progress-section-header">
            <h2>Health Status</h2>
          </div>
          
          <div className="health-grid">
            {healthData.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: 13 }}>No epics to show</p>
            ) : (
              healthData.map(epic => (
                <div key={epic.id} className="health-row">
                  <div className={`health-light ${epic.health}`} />
                  <div className="health-info">
                    <h4>{epic.name}</h4>
                    <span>{epic.progress}% complete</span>
                  </div>
                  <span className={`health-status-label ${epic.health}`}>
                    {epic.health.replace('-', ' ')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Delivery Insights */}
        <div className="delivery-insights-section">
        <div className="progress-section-header">
          <h2>Delivery Insights</h2>
          <p className="chart-subtitle">Track feature delivery status and upcoming deadlines</p>
        </div>
        
        {/* Key Metrics Row */}
        <div className="delivery-metrics-row">
          {deliveryInsights.onTimeRate !== null && (
            <div className={`delivery-metric ${deliveryInsights.onTimeRate >= 80 ? 'positive' : deliveryInsights.onTimeRate >= 50 ? 'warning' : 'negative'}`}>
              <div className="metric-value">{deliveryInsights.onTimeRate}%</div>
              <div className="metric-label">On-Time Delivery</div>
              <div className="metric-detail">Features delivered by target date</div>
            </div>
          )}
          
          <div className={`delivery-metric ${deliveryInsights.overdue.length === 0 ? 'positive' : 'negative'}`}>
            <div className="metric-value">{deliveryInsights.overdue.length}</div>
            <div className="metric-label">Overdue</div>
            <div className="metric-detail">Past target date, not completed</div>
          </div>
          
          <div className={`delivery-metric ${deliveryInsights.dueSoon.length > 0 ? 'warning' : 'neutral'}`}>
            <div className="metric-value">{deliveryInsights.dueSoon.length}</div>
            <div className="metric-label">Due Soon</div>
            <div className="metric-detail">Target date within 30 days</div>
          </div>
          
          <div className="delivery-metric positive">
            <div className="metric-value">{deliveryInsights.recentlyCompleted.length}</div>
            <div className="metric-label">Recently Done</div>
            <div className="metric-detail">Completed in last 30 days</div>
          </div>
        </div>
        
        {/* Alerts */}
        {deliveryInsights.overdue.length > 0 && (
          <div className="delivery-alert overdue">
            <span className="alert-icon">⚠️</span>
            <div className="alert-content">
              <strong>Overdue Features:</strong>
              <span className="alert-features">
                {deliveryInsights.overdue.slice(0, 3).map(f => f.name).join(', ')}
                {deliveryInsights.overdue.length > 3 && ` +${deliveryInsights.overdue.length - 3} more`}
              </span>
            </div>
          </div>
        )}
        
        {deliveryInsights.noTargetDate.length > 0 && (
          <div className="delivery-alert info">
            <span className="alert-icon">📅</span>
            <div className="alert-content">
              <strong>{deliveryInsights.noTargetDate.length} features</strong> have no target date set
            </div>
          </div>
        )}
        
        {/* Upcoming Deadlines */}
        {deliveryInsights.upcomingByMonth.length > 0 && deliveryInsights.totalPending > 0 && (
          <div className="upcoming-deadlines">
            <h4>Upcoming Deadlines</h4>
            <div className="upcoming-months">
              {deliveryInsights.upcomingByMonth.map((month, idx) => (
                <div key={idx} className={`upcoming-month ${month.isCurrent ? 'current' : ''}`}>
                  <div className="month-header">
                    <span className="month-name">{month.month}</span>
                    <span className="month-count">{month.count} feature{month.count !== 1 ? 's' : ''}</span>
                  </div>
                  {month.features.length > 0 && (
                    <ul className="month-features">
                      {month.features.slice(0, 3).map(f => (
                        <li key={f.id}>
                          <span className={`feature-status-dot ${f.status === STATUS.IN_PROGRESS ? 'in-progress' : 'planned'}`} />
                          {f.name}
                        </li>
                      ))}
                      {month.features.length > 3 && (
                        <li className="more-features">+{month.features.length - 3} more</li>
                      )}
                    </ul>
                  )}
                  {month.count === 0 && (
                    <p className="no-features">No deadlines this month</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* All done message */}
        {deliveryInsights.totalPending === 0 && features.length > 0 && (
          <div className="all-done-message">
            <span className="done-icon">🎉</span>
            <div>
              <strong>All features completed!</strong>
              <p>Great work - all {features.length} features have been delivered.</p>
            </div>
          </div>
        )}
        </div>
      </div>

    </div>
  )
}

export default ProgressDashboard
