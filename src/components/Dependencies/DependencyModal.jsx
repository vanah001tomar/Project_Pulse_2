import React, { useState, useMemo } from 'react'
import usePortfolioStore from '../../store/usePortfolioStore'
import { STATUS } from '../../constants/statusFlow'
import './Dependencies.css'

const DependencyModal = ({ isOpen, onClose, feature }) => {
  const { features, updateFeature, getEpicById } = usePortfolioStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIds, setSelectedIds] = useState(feature?.blockedBy || [])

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
        const epic = getEpicById(f.epicId)
        return {
          ...f,
          epicName: epic?.name || 'Unknown Epic',
          isCompleted: f.status === STATUS.DONE,
        }
      })
  }, [features, feature, getEpicById])

  // Filter by search
  const filteredFeatures = useMemo(() => {
    if (!searchTerm) return availableFeatures
    const term = searchTerm.toLowerCase()
    return availableFeatures.filter(f => 
      f.name.toLowerCase().includes(term) ||
      f.epicName.toLowerCase().includes(term)
    )
  }, [availableFeatures, searchTerm])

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

  return (
    <div className="dependency-modal-overlay" onClick={onClose}>
      <div className="dependency-modal" onClick={e => e.stopPropagation()}>
        <h3>Manage Dependencies</h3>
        <p>Select features that must be completed before "{feature.name}" can start.</p>

        <div className="dependency-search">
          <input
            type="text"
            placeholder="Search features..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="dependency-options">
          {filteredFeatures.length === 0 ? (
            <div className="dependency-empty">
              <p>No features available</p>
            </div>
          ) : (
            filteredFeatures.map(f => {
              const isSelected = selectedIds.includes(f.id)
              return (
                <div
                  key={f.id}
                  className={`dependency-option ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleToggle(f.id)}
                >
                  <div className="dependency-checkbox">
                    {isSelected && '✓'}
                  </div>
                  <div className="dependency-option-info">
                    <h4>{f.name}</h4>
                    <span>{f.epicName} • {f.status}</span>
                  </div>
                  {f.isCompleted && (
                    <span className="dependency-status resolved">Done</span>
                  )}
                </div>
              )
            })
          )}
        </div>

        <div className="dependency-modal-actions">
          <button className="dependency-modal-btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="dependency-modal-btn primary" onClick={handleSave}>
            Save Dependencies ({selectedIds.length})
          </button>
        </div>
      </div>
    </div>
  )
}

export default DependencyModal
