import React, { useState, useMemo, useEffect } from 'react'
import usePortfolioStore from '../../store/usePortfolioStore'
import { STATUS } from '../../constants/statusFlow'
import './Dependencies.css'

const DependencyModal = ({ isOpen, onClose, feature }) => {
  // Subscribe to actual state for reactivity
  const features = usePortfolioStore((state) => state.features)
  const epics = usePortfolioStore((state) => state.epics)
  const updateFeature = usePortfolioStore((state) => state.updateFeature)
  const getFeatureProgress = usePortfolioStore((state) => state.getFeatureProgress)
  
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIds, setSelectedIds] = useState([])
  const [groupByEpic, setGroupByEpic] = useState(true)

  // Sync selectedIds when feature changes
  useEffect(() => {
    if (feature) {
      setSelectedIds(feature.blockedBy || [])
      setSearchTerm('')
    }
  }, [feature])

  // Get available features to select as blockers
  const availableFeatures = useMemo(() => {
    if (!feature) return []
    
    return features
      .filter(f => {
        // Can't block itself
        if (f.id === feature.id) return false
        // Can't create circular dependency
        if (f.blockedBy?.includes(feature.id)) return false
        return true
      })
      .map(f => {
        const epic = epics.find(e => e.id === f.epicId)
        const progress = getFeatureProgress?.(f.id) || 0
        return {
          ...f,
          epicId: f.epicId,
          epicName: epic?.name || 'Unknown Epic',
          epicColor: epic?.color || '#6366f1',
          isCompleted: f.status === STATUS.DONE,
          progress,
        }
      })
  }, [features, feature, epics, getFeatureProgress])

  // Filter by search
  const filteredFeatures = useMemo(() => {
    if (!searchTerm) return availableFeatures
    const term = searchTerm.toLowerCase()
    return availableFeatures.filter(f => 
      f.name.toLowerCase().includes(term) ||
      f.epicName.toLowerCase().includes(term)
    )
  }, [availableFeatures, searchTerm])

  // Group by epic
  const groupedFeatures = useMemo(() => {
    if (!groupByEpic) return { ungrouped: filteredFeatures }
    
    const groups = {}
    filteredFeatures.forEach(f => {
      const key = f.epicId || 'other'
      if (!groups[key]) {
        groups[key] = {
          epicName: f.epicName,
          epicColor: f.epicColor,
          features: []
        }
      }
      groups[key].features.push(f)
    })
    return groups
  }, [filteredFeatures, groupByEpic])

  if (!isOpen || !feature) return null

  const handleToggle = (id) => {
    setSelectedIds(prev => 
      prev.includes(id)
        ? prev.filter(i => i !== id)
        : [...prev, id]
    )
  }

  const handleSave = () => {
    updateFeature(feature.id, { blockedBy: selectedIds })
    onClose()
  }

  const handleClearAll = () => {
    setSelectedIds([])
  }

  const currentBlockerCount = feature.blockedBy?.length || 0
  const hasChanges = JSON.stringify(selectedIds.sort()) !== JSON.stringify((feature.blockedBy || []).sort())

  return (
    <div className="dependency-modal-overlay" onClick={onClose}>
      <div className="dependency-modal" onClick={e => e.stopPropagation()}>
        <div className="dependency-modal-header">
          <div>
            <h3>Manage Dependencies</h3>
            <p>Select features that must be completed before <strong>"{feature.name}"</strong> can start.</p>
          </div>
          {currentBlockerCount > 0 && (
            <div className="current-blockers-badge">
              {currentBlockerCount} current blocker{currentBlockerCount !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        <div className="dependency-controls">
          <div className="dependency-search">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search features by name or epic..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="search-clear" onClick={() => setSearchTerm('')}>×</button>
            )}
          </div>
          <div className="dependency-view-toggle">
            <button 
              className={groupByEpic ? 'active' : ''} 
              onClick={() => setGroupByEpic(true)}
              title="Group by Epic"
            >
              📁
            </button>
            <button 
              className={!groupByEpic ? 'active' : ''} 
              onClick={() => setGroupByEpic(false)}
              title="Flat list"
            >
              📋
            </button>
          </div>
        </div>

        <div className="dependency-options">
          {filteredFeatures.length === 0 ? (
            <div className="dependency-empty">
              <span className="empty-icon">🔗</span>
              <p>{searchTerm ? 'No features match your search' : 'No features available to add as dependencies'}</p>
            </div>
          ) : groupByEpic ? (
            Object.entries(groupedFeatures).map(([epicId, group]) => (
              <div key={epicId} className="dependency-epic-group">
                <div className="dependency-epic-header">
                  <div 
                    className="dependency-epic-color" 
                    style={{ backgroundColor: group.epicColor }}
                  />
                  <span>{group.epicName}</span>
                  <span className="dependency-epic-count">{group.features.length}</span>
                </div>
                {group.features.map(f => (
                  <FeatureOption 
                    key={f.id} 
                    feature={f} 
                    isSelected={selectedIds.includes(f.id)}
                    onToggle={() => handleToggle(f.id)}
                  />
                ))}
              </div>
            ))
          ) : (
            filteredFeatures.map(f => (
              <FeatureOption 
                key={f.id} 
                feature={f} 
                isSelected={selectedIds.includes(f.id)}
                onToggle={() => handleToggle(f.id)}
                showEpic
              />
            ))
          )}
        </div>

        <div className="dependency-modal-footer">
          <div className="dependency-selection-info">
            {selectedIds.length > 0 ? (
              <>
                <span className="selection-count">{selectedIds.length} selected</span>
                <button className="clear-selection" onClick={handleClearAll}>Clear all</button>
              </>
            ) : (
              <span className="selection-hint">Click features to add them as blockers</span>
            )}
          </div>
          <div className="dependency-modal-actions">
            <button className="dependency-modal-btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button 
              className={`dependency-modal-btn primary ${hasChanges ? 'has-changes' : ''}`} 
              onClick={handleSave}
            >
              {hasChanges ? 'Save Changes' : 'Done'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Separate component for feature option to keep code clean
const FeatureOption = ({ feature, isSelected, onToggle, showEpic }) => {
  const statusClass = feature.status.toLowerCase().replace(/\s+/g, '-')
  
  return (
    <div
      className={`dependency-option ${isSelected ? 'selected' : ''} ${feature.isCompleted ? 'completed' : ''}`}
      onClick={onToggle}
    >
      <div className="dependency-checkbox">
        {isSelected && <span className="check-icon">✓</span>}
      </div>
      
      <div className="dependency-option-content">
        <div className="dependency-option-main">
          <h4>{feature.name}</h4>
          <div className="dependency-option-meta">
            {showEpic && (
              <span className="dependency-option-epic">{feature.epicName}</span>
            )}
            <span className={`dependency-option-status status-${statusClass}`}>
              {feature.status}
            </span>
            {feature.wsjfScore && (
              <span className="dependency-option-wsjf" title="WSJF Score">
                ⚡ {feature.wsjfScore.toFixed(1)}
              </span>
            )}
          </div>
        </div>
        
        {!feature.isCompleted && (
          <div className="dependency-option-progress">
            <div className="mini-progress-bar">
              <div 
                className="mini-progress-fill" 
                style={{ width: `${feature.progress}%` }}
              />
            </div>
            <span>{feature.progress}%</span>
          </div>
        )}
      </div>
      
      {feature.isCompleted && (
        <span className="dependency-completed-badge">✓ Done</span>
      )}
    </div>
  )
}

export default DependencyModal
