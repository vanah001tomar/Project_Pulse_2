import React from 'react'
import { useNavigate } from 'react-router-dom'
import usePortfolioStore from '../../store/usePortfolioStore'
import './Portfolio.css'

const HierarchyTree = ({ onEdit, onAddChild }) => {
  const navigate = useNavigate()
  const themes = usePortfolioStore((state) => state.themes)
  const getThemeProgress = usePortfolioStore((state) => state.getThemeProgress)
  const deleteTheme = usePortfolioStore((state) => state.deleteTheme)
  const loading = usePortfolioStore((state) => state.loading)
  const error = usePortfolioStore((state) => state.error)
  const clearError = usePortfolioStore((state) => state.clearError)
  const loadPortfolio = usePortfolioStore((state) => state.loadPortfolio)

  if (error) {
    return (
      <div className="hierarchy-empty">
        <p>{error}</p>
        <button
          className="add-entity-btn secondary"
          onClick={() => {
            clearError()
            loadPortfolio()
          }}
        >
          Retry
        </button>
      </div>
    )
  }

  if (loading.portfolio) {
    return (
      <div className="hierarchy-empty">
        <p>Loading themes...</p>
      </div>
    )
  }

  if (themes.length === 0) {
    return (
      <div className="hierarchy-empty">
        <p>No themes yet. Create your first theme to get started.</p>
        <button
          className="add-entity-btn"
          onClick={() => onAddChild(null, null)}
        >
          + Create Theme
        </button>
      </div>
    )
  }

  return (
    <div className="hierarchy-tree">
      {themes.map((theme) => {
        const progress = getThemeProgress(theme.id)
        const statusKey = theme.status?.toLowerCase().replace(' ', '-') || 'planned'

        return (
          <div
            key={`theme-${theme.id}`}
            className="entity-row level-0 entity-row-clickable"
          >
            <div
              className="entity-row-header"
              onClick={() => navigate(`/themes/${theme.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  navigate(`/themes/${theme.id}`)
                }
              }}
            >
              <div className="entity-row-left">
                <div className="entity-expand-spacer" />
                {theme.color && (
                  <div
                    className="entity-color-bar"
                    style={{ backgroundColor: theme.color }}
                  />
                )}
                <span className="entity-type-badge theme">theme</span>
              </div>

              <div className="entity-info">
                <h3>{theme.name}</h3>
                {theme.description && <p>{theme.description}</p>}
              </div>

              <div className="entity-meta">
                <div className="entity-progress">
                  <div className="entity-progress-bar">
                    <span style={{ width: `${progress || 0}%` }} />
                  </div>
                  <span className="entity-progress-text">{progress || 0}%</span>
                </div>

                <span className={`entity-status status-${statusKey}`}>
                  {theme.status}
                </span>

                <div className="entity-meta-optional" />
              </div>

              <div className="entity-actions">
                <button
                  className="entity-action-btn"
                  onClick={(event) => {
                    event.stopPropagation()
                    onEdit({ ...theme, type: 'theme' })
                  }}
                  title="Edit"
                >
                  ✎
                </button>
                <button
                  className="entity-action-btn danger"
                  onClick={(event) => {
                    event.stopPropagation()
                    deleteTheme(theme.id)
                  }}
                  title="Delete"
                >
                  🗑
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default HierarchyTree
