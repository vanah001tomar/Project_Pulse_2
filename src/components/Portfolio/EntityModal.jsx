import React, { useState, useEffect } from 'react'
import { STATUS, THEME_COLORS, ENTITY_LABELS } from '../../constants/statusFlow'
import { calculateWSJF } from '../../utils/wsjfCalculations'
import './Portfolio.css'

const EntityModal = ({ 
  isOpen, 
  onClose, 
  entityType, 
  entity = null, 
  parentId = null,
  onSave 
}) => {
  const isEditing = !!entity

  const getDefaultFormData = () => {
    const base = {
      name: '',
      description: '',
      status: STATUS.PLANNED,
      owner: '',
      startDate: new Date().toISOString().split('T')[0],
      targetDate: '',
    }

    if (entityType === 'theme') {
      return { ...base, color: THEME_COLORS[0] }
    }

    if (entityType === 'epic' || entityType === 'feature') {
      return {
        ...base,
        businessValue: 5,
        timeCriticality: 5,
        riskReduction: 5,
        effort: 5,
      }
    }

    return base
  }

  const [formData, setFormData] = useState(getDefaultFormData())

  useEffect(() => {
    const getDefaults = () => {
      const base = {
        name: '',
        description: '',
        status: STATUS.PLANNED,
        owner: '',
        startDate: new Date().toISOString().split('T')[0],
        targetDate: '',
      }

      if (entityType === 'theme') {
        return { ...base, color: THEME_COLORS[0] }
      }

      if (entityType === 'epic' || entityType === 'feature') {
        return {
          ...base,
          businessValue: 5,
          timeCriticality: 5,
          riskReduction: 5,
          effort: 5,
        }
      }

      return base
    }

    if (entity) {
      setFormData({ ...getDefaults(), ...entity })
    } else {
      setFormData(getDefaults())
    }
  }, [entity, entityType, isOpen])

  if (!isOpen) return null

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const data = { ...formData }
    
    // Add parent ID based on entity type
    if (entityType === 'initiative' && parentId) {
      data.themeId = parentId
    } else if (entityType === 'epic' && parentId) {
      data.initiativeId = parentId
    } else if (entityType === 'feature' && parentId) {
      data.epicId = parentId
    }

    // Calculate WSJF score for epics and features
    if (entityType === 'epic' || entityType === 'feature') {
      data.wsjfScore = calculateWSJF(data)
    }

    onSave(data)
    onClose()
  }

  const wsjfScore = (entityType === 'epic' || entityType === 'feature')
    ? calculateWSJF(formData)
    : null

  return (
    <div className="entity-modal-overlay" onClick={onClose}>
      <div className="entity-modal" onClick={e => e.stopPropagation()}>
        <h3>{isEditing ? `Edit ${ENTITY_LABELS[entityType]}` : `Create ${ENTITY_LABELS[entityType]}`}</h3>
        
        <form className="entity-modal-form" onSubmit={handleSubmit}>
          <div className="entity-modal-field">
            <label>Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={e => handleChange('name', e.target.value)}
              placeholder={`Enter ${entityType} name`}
              required
            />
          </div>

          <div className="entity-modal-field">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={e => handleChange('description', e.target.value)}
              placeholder="Brief description..."
              rows={3}
            />
          </div>

          <div className="entity-modal-row">
            <div className="entity-modal-field">
              <label>Status</label>
              <select
                value={formData.status}
                onChange={e => handleChange('status', e.target.value)}
              >
                <option value={STATUS.PLANNED}>Planned</option>
                <option value={STATUS.IN_PROGRESS}>In Progress</option>
                <option value={STATUS.DONE}>Done</option>
              </select>
            </div>

            <div className="entity-modal-field">
              <label>Owner</label>
              <input
                type="text"
                value={formData.owner}
                onChange={e => handleChange('owner', e.target.value)}
                placeholder="Team or person"
              />
            </div>
          </div>

          {entityType !== 'theme' && (
            <div className="entity-modal-row">
              <div className="entity-modal-field">
                <label>Start Date</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={e => handleChange('startDate', e.target.value)}
                />
              </div>

              <div className="entity-modal-field">
                <label>Target Date</label>
                <input
                  type="date"
                  value={formData.targetDate}
                  onChange={e => handleChange('targetDate', e.target.value)}
                />
              </div>
            </div>
          )}

          {entityType === 'theme' && (
            <div className="entity-modal-field">
              <label>Color</label>
              <div className="color-picker">
                {THEME_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    className={`color-option ${formData.color === color ? 'selected' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => handleChange('color', color)}
                  />
                ))}
              </div>
            </div>
          )}

          {(entityType === 'epic' || entityType === 'feature') && (
            <div className="wsjf-section">
              <h4>Priority Scoring (WSJF)</h4>
              <div className="wsjf-grid">
                <div className="wsjf-field">
                  <label>Business Value</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.businessValue}
                    onChange={e => handleChange('businessValue', parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="wsjf-field">
                  <label>Time Criticality</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.timeCriticality}
                    onChange={e => handleChange('timeCriticality', parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="wsjf-field">
                  <label>Risk Reduction</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.riskReduction}
                    onChange={e => handleChange('riskReduction', parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="wsjf-field">
                  <label>Effort</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.effort}
                    onChange={e => handleChange('effort', parseInt(e.target.value) || 1)}
                  />
                </div>
              </div>
              <div className="wsjf-score">
                <span>WSJF Score</span>
                <strong>{wsjfScore?.toFixed(2) || '0.00'}</strong>
              </div>
            </div>
          )}

          <div className="entity-modal-actions">
            <button type="button" className="entity-modal-btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="entity-modal-btn primary">
              {isEditing ? 'Save Changes' : `Create ${ENTITY_LABELS[entityType]}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EntityModal
