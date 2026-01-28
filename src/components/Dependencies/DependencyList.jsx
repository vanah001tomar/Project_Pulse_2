import React, { useState, useMemo } from 'react'
import usePortfolioStore from '../../store/usePortfolioStore'
import { STATUS } from '../../constants/statusFlow'
import DependencyModal from './DependencyModal'
import './Dependencies.css'

const DependencyList = ({ epicId }) => {
  const { 
    getEpicDependencies, 
    getFeaturesByEpic, 
    getFeatureById,
    getEpicById 
  } = usePortfolioStore()
  
  const [selectedFeature, setSelectedFeature] = useState(null)
  const [expandedGroups, setExpandedGroups] = useState(new Set())

  const epic = getEpicById(epicId)
  const features = getFeaturesByEpic(epicId)
  const dependencies = getEpicDependencies(epicId)

  // Group dependencies by feature
  const groupedDependencies = useMemo(() => {
    const groups = {}
    
    features.forEach(feature => {
      if (feature.blockedBy?.length > 0) {
        groups[feature.id] = {
          feature,
          blockers: feature.blockedBy.map(bId => {
            const blocker = getFeatureById(bId)
            return {
              ...blocker,
              resolved: blocker?.status === STATUS.DONE
            }
          }).filter(Boolean)
        }
      }
    })
    
    return groups
  }, [features, getFeatureById])

  const stats = useMemo(() => {
    const total = dependencies.length
    const resolved = dependencies.filter(d => d.resolved).length
    const unresolved = total - resolved
    return { total, resolved, unresolved }
  }, [dependencies])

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

  const getRiskLevel = (unresolvedCount) => {
    if (unresolvedCount >= 3) return 'high'
    if (unresolvedCount >= 1) return 'medium'
    return 'low'
  }

  if (!epic) return null

  return (
    <div className="dependencies-section">
      <div className="dependencies-header">
        <h2>Dependencies for {epic.name}</h2>
        <div className="dependencies-summary">
          <div className="dependency-stat total">
            <span>📊</span>
            <span>{stats.total} total</span>
          </div>
          <div className="dependency-stat resolved">
            <span>✓</span>
            <span>{stats.resolved} resolved</span>
          </div>
          {stats.unresolved > 0 && (
            <div className="dependency-stat unresolved">
              <span>⚠</span>
              <span>{stats.unresolved} blocking</span>
            </div>
          )}
        </div>
      </div>

      {Object.keys(groupedDependencies).length === 0 ? (
        <div className="dependency-empty">
          <p>No dependencies defined for features in this epic.</p>
        </div>
      ) : (
        <div className="dependency-list">
          {Object.entries(groupedDependencies).map(([featureId, group]) => {
            const isExpanded = expandedGroups.has(parseInt(featureId))
            const unresolvedCount = group.blockers.filter(b => !b.resolved).length
            const hasBlockers = unresolvedCount > 0
            
            return (
              <div key={featureId} className="dependency-group">
                <div 
                  className="dependency-group-header"
                  onClick={() => toggleGroup(parseInt(featureId))}
                >
                  <div className="dependency-group-info">
                    <span>{isExpanded ? '▼' : '▶'}</span>
                    <h4>{group.feature.name}</h4>
                    <span className={`dependency-group-badge ${hasBlockers ? 'has-blockers' : 'clear'}`}>
                      {hasBlockers 
                        ? `${unresolvedCount} blocking`
                        : 'All clear'
                      }
                    </span>
                  </div>
                  {hasBlockers && (
                    <span className={`risk-indicator ${getRiskLevel(unresolvedCount)}`}>
                      {getRiskLevel(unresolvedCount)} risk
                    </span>
                  )}
                </div>

                {isExpanded && (
                  <div className="dependency-group-items">
                    {group.blockers.map(blocker => (
                      <div key={blocker.id} className="dependency-item">
                        <div className="dependency-arrow">
                          <div className="dependency-feature">
                            <span className="dependency-feature-name">{blocker.name}</span>
                          </div>
                          <span className="dependency-icon">→</span>
                          <div className="dependency-feature">
                            <span className="dependency-feature-name">{group.feature.name}</span>
                          </div>
                        </div>
                        <span className={`dependency-status ${blocker.resolved ? 'resolved' : 'unresolved'}`}>
                          {blocker.resolved ? 'Resolved' : 'Blocking'}
                        </span>
                      </div>
                    ))}
                    
                    <button 
                      className="add-entity-btn secondary"
                      style={{ marginTop: 8 }}
                      onClick={() => setSelectedFeature(group.feature)}
                    >
                      + Manage Dependencies
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Add dependency button for features without dependencies */}
      {features.some(f => !f.blockedBy?.length) && (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>
            Features without dependencies:
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {features
              .filter(f => !f.blockedBy?.length)
              .map(f => (
                <button
                  key={f.id}
                  className="add-entity-btn secondary"
                  onClick={() => setSelectedFeature(f)}
                >
                  {f.name}
                </button>
              ))
            }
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
