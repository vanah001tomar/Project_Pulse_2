import React from 'react'
import { rankByWSJF, getWSJFTier } from '../../utils/wsjfCalculations'
import './Prioritization.css'

const RankedBacklog = ({ items, entityType, onItemClick }) => {
  const rankedItems = rankByWSJF(items)

  if (rankedItems.length === 0) {
    return (
      <div className="ranked-backlog">
        <div className="backlog-header">
          <h2>Ranked Backlog</h2>
        </div>
        <div className="backlog-empty">
          <p>No {entityType}s to prioritize yet.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="ranked-backlog">
      <div className="backlog-header">
        <h2>Ranked Backlog</h2>
        <span style={{ fontSize: 12, color: '#64748b' }}>
          {rankedItems.length} items
        </span>
      </div>

      <div className="backlog-list">
        {rankedItems.map((item) => {
          const tier = getWSJFTier(item.wsjfScore || 0)
          
          return (
            <div 
              key={item.id} 
              className="backlog-item"
              onClick={() => onItemClick?.(item)}
              style={{ cursor: onItemClick ? 'pointer' : 'default' }}
            >
              <div className={`backlog-rank ${tier}`}>
                #{item.rank}
              </div>

              <div className="backlog-info">
                <h4>{item.name}</h4>
                <p>{item.description || 'No description'}</p>
              </div>

              <div className="backlog-scores">
                <div className="backlog-score">
                  <span>BV</span>
                  <span>{item.businessValue || 0}</span>
                </div>
                <div className="backlog-score">
                  <span>TC</span>
                  <span>{item.timeCriticality || 0}</span>
                </div>
                <div className="backlog-score">
                  <span>RR</span>
                  <span>{item.riskReduction || 0}</span>
                </div>
                <div className="backlog-score">
                  <span>Eff</span>
                  <span>{item.effort || 0}</span>
                </div>
              </div>

              <div className="backlog-meta">
                <div className="backlog-wsjf">
                  <span className="backlog-wsjf-label">WSJF</span>
                  <span className="backlog-wsjf-value">{(item.wsjfScore || 0).toFixed(1)}</span>
                </div>
                <span className={`backlog-tier ${tier}`}>
                  {tier}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default RankedBacklog
