import React, { useState, useMemo } from 'react'
import usePortfolioStore from '../../store/usePortfolioStore'
import { STATUS } from '../../constants/statusFlow'
import DependencyModal from './DependencyModal'
import './Dependencies.css'

const DependencyList = ({ epicId }) => {
  // Subscribe to the actual state arrays to ensure reactivity
  const features = usePortfolioStore((state) => state.features)
  const epics = usePortfolioStore((state) => state.epics)
  const getFeatureProgress = usePortfolioStore((state) => state.getFeatureProgress)
  
  const [selectedFeature, setSelectedFeature] = useState(null)
  const [expandedGroups, setExpandedGroups] = useState(new Set())
  const [viewMode, setViewMode] = useState('grouped') // 'grouped' | 'all' | 'blocking'

  // Derive data from subscribed state
  const epic = useMemo(() => epics.find(e => e.id === epicId), [epics, epicId])
  const epicFeatures = useMemo(() => features.filter(f => f.epicId === epicId), [features, epicId])
  
  // Get all dependencies for this epic's features
  const dependencies = useMemo(() => {
    const deps = []
    epicFeatures.forEach(feature => {
      if (feature.blockedBy?.length > 0) {
        feature.blockedBy.forEach(blockerId => {
          const blocker = features.find(f => f.id === blockerId)
          if (blocker) {
            deps.push({
              feature,
              blocker,
              resolved: blocker.status === STATUS.DONE
            })
          }
        })
      }
    })
    return deps
  }, [epicFeatures, features])

  // Group dependencies by feature
  const groupedDependencies = useMemo(() => {
    const groups = {}
    
    epicFeatures.forEach(feature => {
      if (feature.blockedBy?.length > 0) {
        groups[feature.id] = {
          feature,
          blockers: feature.blockedBy.map(bId => {
            const blocker = features.find(f => f.id === bId)
            if (!blocker) return null
            const progress = getFeatureProgress?.(bId) || 0
            return {
              ...blocker,
              resolved: blocker.status === STATUS.DONE,
              progress
            }
          }).filter(Boolean)
        }
      }
    })
    
    return groups
  }, [epicFeatures, features, getFeatureProgress])

  const stats = useMemo(() => {
    const total = dependencies.length
    const resolved = dependencies.filter(d => d.resolved).length
    const unresolved = total - resolved
    const criticalPath = Object.values(groupedDependencies).filter(g => 
      g.blockers.some(b => !b.resolved && b.wsjfScore > 3)
    ).length
    return { total, resolved, unresolved, criticalPath }
  }, [dependencies, groupedDependencies])

  const toggleGroup = (featureId) => {
    setExpandedGroups(prev => {
      const next = new Set(prev)
      if (next.has(featureId)) {
        next.delete(featureId)
      } else {
        next.add(featureId)
      }
      return next
    })
  }

  const expandAll = () => {
    setExpandedGroups(new Set(Object.keys(groupedDependencies).map(Number)))
  }

  const collapseAll = () => {
    setExpandedGroups(new Set())
  }

  const getRiskLevel = (unresolvedCount, blockers) => {
    // Check if any unresolved blocker has high WSJF (critical path)
    const hasHighPriority = blockers.some(b => !b.resolved && b.wsjfScore > 4)
    if (hasHighPriority || unresolvedCount >= 3) return 'high'
    if (unresolvedCount >= 2) return 'medium'
    if (unresolvedCount >= 1) return 'low'
    return 'none'
  }

  const getRiskIcon = (level) => {
    switch (level) {
      case 'high': return '🔴'
      case 'medium': return '🟡'
      case 'low': return '🟢'
      default: return '✅'
    }
  }

  // Filter based on view mode
  const filteredGroups = useMemo(() => {
    if (viewMode === 'all') return groupedDependencies
    if (viewMode === 'blocking') {
      const filtered = {}
      Object.entries(groupedDependencies).forEach(([id, group]) => {
        if (group.blockers.some(b => !b.resolved)) {
          filtered[id] = group
        }
      })
      return filtered
    }
    return groupedDependencies
  }, [groupedDependencies, viewMode])

  if (!epic) return null

  const hasNoDependencies = Object.keys(groupedDependencies).length === 0
  const featuresWithoutDeps = epicFeatures.filter(f => !f.blockedBy?.length)

  return (
    <div className="dependencies-section">
      {/* Header */}
      <div className="dependencies-header">
        <div className="dependencies-title">
          <h2>🔗 Dependencies</h2>
          <span className="dependencies-subtitle">for {epic.name}</span>
        </div>
        
        <div className="dependencies-summary">
          <div className="dependency-stat-card">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="dependency-stat-card resolved">
            <span className="stat-value">{stats.resolved}</span>
            <span className="stat-label">Resolved</span>
          </div>
          {stats.unresolved > 0 && (
            <div className="dependency-stat-card blocking">
              <span className="stat-value">{stats.unresolved}</span>
              <span className="stat-label">Blocking</span>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      {!hasNoDependencies && (
        <div className="dependencies-controls">
          <div className="view-mode-toggle">
            <button 
              className={viewMode === 'grouped' ? 'active' : ''} 
              onClick={() => setViewMode('grouped')}
            >
              All
            </button>
            <button 
              className={viewMode === 'blocking' ? 'active' : ''} 
              onClick={() => setViewMode('blocking')}
            >
              Blocking Only
            </button>
          </div>
          <div className="expand-controls">
            <button onClick={expandAll}>Expand All</button>
            <button onClick={collapseAll}>Collapse All</button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {hasNoDependencies ? (
        <div className="dependency-empty-state">
          <div className="empty-icon-large">🔗</div>
          <h3>No Dependencies Yet</h3>
          <p>Dependencies help you track which features must be completed before others can start.</p>
          <p className="empty-hint">Click on a feature below to add its dependencies.</p>
        </div>
      ) : (
        <div className="dependency-list">
          {Object.entries(filteredGroups).map(([featureId, group]) => {
            const isExpanded = expandedGroups.has(parseInt(featureId))
            const unresolvedCount = group.blockers.filter(b => !b.resolved).length
            const resolvedCount = group.blockers.length - unresolvedCount
            const riskLevel = getRiskLevel(unresolvedCount, group.blockers)
            
            return (
              <div key={featureId} className={`dependency-group risk-${riskLevel}`}>
                <div 
                  className="dependency-group-header"
                  onClick={() => toggleGroup(parseInt(featureId))}
                >
                  <div className="dependency-group-left">
                    <span className="expand-icon">{isExpanded ? '▼' : '▶'}</span>
                    <div className="dependency-group-info">
                      <h4>{group.feature.name}</h4>
                      <div className="dependency-group-meta">
                        <span className="blocker-count">
                          {group.blockers.length} blocker{group.blockers.length !== 1 ? 's' : ''}
                        </span>
                        {resolvedCount > 0 && (
                          <span className="resolved-count">
                            ✓ {resolvedCount} resolved
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="dependency-group-right">
                    {unresolvedCount > 0 ? (
                      <div className={`risk-badge risk-${riskLevel}`}>
                        <span>{getRiskIcon(riskLevel)}</span>
                        <span>{unresolvedCount} blocking</span>
                      </div>
                    ) : (
                      <div className="risk-badge risk-none">
                        <span>✅</span>
                        <span>All clear</span>
                      </div>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="dependency-group-body">
                    <div className="dependency-items">
                      {group.blockers.map(blocker => (
                        <div 
                          key={blocker.id} 
                          className={`dependency-item ${blocker.resolved ? 'resolved' : 'blocking'}`}
                        >
                          <div className="dependency-flow">
                            <div className="dependency-from">
                              <div className="feature-chip">
                                <span className="feature-name">{blocker.name}</span>
                                {blocker.wsjfScore && (
                                  <span className="feature-wsjf">⚡{blocker.wsjfScore.toFixed(1)}</span>
                                )}
                              </div>
                              {!blocker.resolved && (
                                <div className="blocker-progress">
                                  <div className="progress-track">
                                    <div 
                                      className="progress-fill" 
                                      style={{ width: `${blocker.progress}%` }}
                                    />
                                  </div>
                                  <span>{blocker.progress}%</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="dependency-arrow">
                              <div className="arrow-line" />
                              <span className="arrow-label">blocks</span>
                              <div className="arrow-head">→</div>
                            </div>
                            
                            <div className="dependency-to">
                              <span className="feature-name">{group.feature.name}</span>
                            </div>
                          </div>
                          
                          <div className={`dependency-status-badge ${blocker.resolved ? 'resolved' : 'blocking'}`}>
                            {blocker.resolved ? (
                              <>✓ Resolved</>
                            ) : (
                              <>⚠ Blocking</>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <button 
                      className="manage-deps-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedFeature(group.feature)
                      }}
                    >
                      <span>⚙️</span> Manage Dependencies
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Features without dependencies */}
      {featuresWithoutDeps.length > 0 && (
        <div className="features-without-deps">
          <div className="section-label">
            <span>📋</span>
            <span>Features without dependencies ({featuresWithoutDeps.length})</span>
          </div>
          <div className="feature-chips">
            {featuresWithoutDeps.map(f => {
              const statusClass = f.status.toLowerCase().replace(/\s+/g, '-')
              return (
                <button
                  key={f.id}
                  className={`feature-chip-btn status-${statusClass}`}
                  onClick={() => setSelectedFeature(f)}
                  title={`Click to add dependencies for "${f.name}"`}
                >
                  <span className="chip-name">{f.name}</span>
                  <span className="chip-add">+</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <DependencyModal
        isOpen={!!selectedFeature}
        onClose={() => setSelectedFeature(null)}
        feature={selectedFeature}
      />
    </div>
  )
}

export default DependencyList
