import React, { useMemo } from 'react'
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
  const { 
    themes, 
    initiatives, 
    epics, 
    features,
    getThemeProgress,
    getInitiativeProgress,
    getEpicProgress,
    getEntityHealth,
    getOverallProgress
  } = usePortfolioStore()

  // Calculate stats
  const stats = useMemo(() => {
    const countByStatus = (items) => ({
      planned: items.filter(i => i.status === STATUS.PLANNED).length,
      inProgress: items.filter(i => i.status === STATUS.IN_PROGRESS).length,
      done: items.filter(i => i.status === STATUS.DONE).length,
    })

    return {
      themes: countByStatus(themes),
      initiatives: countByStatus(initiatives),
      epics: countByStatus(epics),
      features: countByStatus(features),
      overall: getOverallProgress(),
    }
  }, [themes, initiatives, epics, features, getOverallProgress])

  // Get health data for epics
  const healthData = useMemo(() => {
    return epics.map(epic => ({
      ...epic,
      progress: getEpicProgress(epic.id),
      health: getEntityHealth('epic', epic.id),
      expected: getExpectedProgress(epic.startDate, epic.targetDate),
    })).sort((a, b) => {
      // Sort by health: blocked first, then at-risk, then on-track
      const order = { blocked: 0, 'at-risk': 1, 'on-track': 2 }
      return (order[a.health] || 2) - (order[b.health] || 2)
    }).slice(0, 8)
  }, [epics, getEpicProgress, getEntityHealth])

  // Progress data for themes/initiatives
  const progressData = useMemo(() => {
    return themes.map(t => ({
      id: t.id,
      name: t.name,
      type: 'Theme',
      color: t.color,
      progress: getThemeProgress(t.id),
      children: initiatives
        .filter(i => i.themeId === t.id)
        .map(i => ({
          id: i.id,
          name: i.name,
          type: 'Initiative',
          progress: getInitiativeProgress(i.id),
          expected: getExpectedProgress(i.startDate, i.targetDate),
        }))
    }))
  }, [themes, initiatives, getThemeProgress, getInitiativeProgress])

  // Delivery data (planned vs actual by month)
  const deliveryData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
    return months.map((month, idx) => {
      // Simulated data - in production this would come from actual dates
      const planned = Math.round((idx + 1) * (features.length / 6))
      const actual = features.filter(f => f.status === STATUS.DONE).length * ((idx + 1) / 6)
      return {
        month,
        planned,
        actual: Math.round(actual),
      }
    })
  }, [features])

  const navItems = [
    { path: '/portfolio', label: 'Hierarchy' },
    { path: '/portfolio/roadmap', label: 'Roadmap' },
    { path: '/portfolio/priority', label: 'Priority' },
    { path: '/portfolio/progress', label: 'Progress' },
  ]

  const getProgressColor = (progress) => {
    if (progress >= 80) return '#22c55e'
    if (progress >= 50) return '#3b82f6'
    if (progress >= 25) return '#f59e0b'
    return '#94a3b8'
  }

  return (
    <div className="progress-page" data-theme={theme}>
      {/* Top Bar */}
      <div className="portfolio-topbar">
        <div className="portfolio-topbar-left">
          <div>
            <h1>Progress</h1>
            <p>Overall: {stats.overall}% complete</p>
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

      {/* Summary Cards */}
      <div className="progress-summary">
        <div className="progress-summary-card themes">
          <h4>Themes</h4>
          <div className="progress-summary-value">
            <span>{stats.themes.done}</span>
            <span>/ {themes.length} done</span>
          </div>
        </div>
        <div className="progress-summary-card initiatives">
          <h4>Initiatives</h4>
          <div className="progress-summary-value">
            <span>{stats.initiatives.done}</span>
            <span>/ {initiatives.length} done</span>
          </div>
        </div>
        <div className="progress-summary-card epics">
          <h4>Epics</h4>
          <div className="progress-summary-value">
            <span>{stats.epics.done}</span>
            <span>/ {epics.length} done</span>
          </div>
        </div>
        <div className="progress-summary-card features">
          <h4>Features</h4>
          <div className="progress-summary-value">
            <span>{stats.features.done}</span>
            <span>/ {features.length} done</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="progress-content">
        {/* Progress by Entity */}
        <div className="progress-by-entity">
          <div className="progress-section-header">
            <h2>Progress by Theme & Initiative</h2>
          </div>
          
          <div className="progress-bars">
            {progressData.map(theme => (
              <React.Fragment key={theme.id}>
                <div className="progress-bar-item">
                  <div className="progress-bar-header">
                    <div className="progress-bar-info">
                      <div 
                        className="progress-bar-color" 
                        style={{ backgroundColor: theme.color }} 
                      />
                      <span className="progress-bar-name">{theme.name}</span>
                      <span className="progress-bar-type">Theme</span>
                    </div>
                    <div className="progress-bar-meta">
                      <span className="progress-bar-percent">{theme.progress}%</span>
                    </div>
                  </div>
                  <div className="progress-bar-track">
                    <div 
                      className="progress-bar-fill"
                      style={{ 
                        width: `${theme.progress}%`,
                        backgroundColor: getProgressColor(theme.progress)
                      }}
                    />
                  </div>
                </div>

                {theme.children.map(initiative => (
                  <div key={initiative.id} className="progress-bar-item" style={{ marginLeft: 24 }}>
                    <div className="progress-bar-header">
                      <div className="progress-bar-info">
                        <span className="progress-bar-name">{initiative.name}</span>
                        <span className="progress-bar-type">Initiative</span>
                      </div>
                      <div className="progress-bar-meta">
                        <span className="progress-bar-percent">{initiative.progress}%</span>
                      </div>
                    </div>
                    <div className="progress-bar-track">
                      <div 
                        className="progress-bar-fill"
                        style={{ 
                          width: `${initiative.progress}%`,
                          backgroundColor: getProgressColor(initiative.progress)
                        }}
                      />
                      {initiative.expected > 0 && (
                        <div 
                          className="progress-bar-expected"
                          style={{ left: `${initiative.expected}%` }}
                          title={`Expected: ${initiative.expected}%`}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>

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
      </div>

      {/* Delivery Chart */}
      <div className="delivery-chart-section">
        <div className="progress-section-header">
          <h2>Planned vs Actual Delivery</h2>
        </div>
        
        <div className="delivery-chart">
          <div className="chart-y-labels">
            <span>{features.length}</span>
            <span>{Math.round(features.length * 0.75)}</span>
            <span>{Math.round(features.length * 0.5)}</span>
            <span>{Math.round(features.length * 0.25)}</span>
            <span>0</span>
          </div>
          
          <div className="chart-axes">
            <div className="chart-grid-lines">
              {[0, 25, 50, 75].map(pct => (
                <div 
                  key={pct} 
                  className="chart-grid-line" 
                  style={{ top: `${pct}%` }}
                />
              ))}
            </div>
          </div>
          
          <div className="chart-bars">
            {deliveryData.map((data, idx) => (
              <div key={idx} className="chart-bar-group">
                <div className="chart-bar-pair">
                  <div 
                    className="chart-bar planned"
                    style={{ 
                      height: `${(data.planned / features.length) * 100}%`,
                      minHeight: 4
                    }}
                  />
                  <div 
                    className="chart-bar actual"
                    style={{ 
                      height: `${(data.actual / features.length) * 100}%`,
                      minHeight: data.actual > 0 ? 4 : 0
                    }}
                  />
                </div>
                <span className="chart-bar-label">{data.month}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="chart-legend">
          <div className="chart-legend-item">
            <div className="chart-legend-color" style={{ backgroundColor: 'rgba(148, 163, 184, 0.4)' }} />
            <span>Planned</span>
          </div>
          <div className="chart-legend-item">
            <div className="chart-legend-color" style={{ backgroundColor: '#2563eb' }} />
            <span>Actual</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className={`stat-card ${stats.features.done > 0 ? 'positive' : 'neutral'}`}>
          <h5>Features Completed</h5>
          <p>{stats.features.done}</p>
        </div>
        <div className={`stat-card ${stats.features.inProgress > 0 ? 'neutral' : 'neutral'}`}>
          <h5>In Progress</h5>
          <p>{stats.features.inProgress}</p>
        </div>
        <div className={`stat-card ${stats.features.planned > stats.features.done ? 'negative' : 'positive'}`}>
          <h5>Remaining</h5>
          <p>{stats.features.planned}</p>
        </div>
      </div>
    </div>
  )
}

export default ProgressDashboard
