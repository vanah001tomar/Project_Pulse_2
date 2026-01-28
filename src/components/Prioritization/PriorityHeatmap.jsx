import React, { useState, useMemo } from 'react'
import { getHeatmapColor } from '../../utils/wsjfCalculations'
import './Prioritization.css'

const PriorityHeatmap = ({ items, onCellClick }) => {
  const [hoveredCell, setHoveredCell] = useState(null)

  // Create a 10x10 grid (effort 1-10 vs value 3-30)
  // Value = BV + TC + RR (each 1-10, so total 3-30)
  const gridData = useMemo(() => {
    const grid = {}
    
    items.forEach(item => {
      const effort = Math.min(10, Math.max(1, item.effort || 1))
      const value = (item.businessValue || 0) + (item.timeCriticality || 0) + (item.riskReduction || 0)
      // Normalize value to 1-10 scale (value ranges from 3-30, map to 1-10)
      const valueNormalized = Math.min(10, Math.max(1, Math.round((value - 3) / 2.7) + 1))
      
      const key = `${effort}-${valueNormalized}`
      if (!grid[key]) {
        grid[key] = []
      }
      grid[key].push(item)
    })
    
    return grid
  }, [items])

  const handleCellClick = (effort, value) => {
    const key = `${effort}-${value}`
    const cellItems = gridData[key] || []
    if (cellItems.length > 0 && onCellClick) {
      onCellClick(cellItems)
    }
  }

  const renderGrid = () => {
    const rows = []
    
    // Y-axis: Value (10 to 1, top to bottom for higher value at top)
    for (let value = 10; value >= 1; value--) {
      const cells = []
      
      // Y-axis label
      cells.push(
        <div key={`y-${value}`} className="heatmap-y-label">
          {value * 3}
        </div>
      )
      
      // X-axis: Effort (1 to 10)
      for (let effort = 1; effort <= 10; effort++) {
        const key = `${effort}-${value}`
        const cellItems = gridData[key] || []
        const count = cellItems.length
        const wsjf = effort > 0 ? (value * 3) / effort : 0
        const bgColor = count > 0 ? getHeatmapColor(value * 3, effort) : 'rgba(148, 163, 184, 0.1)'
        
        cells.push(
          <div
            key={key}
            className="heatmap-cell"
            style={{ backgroundColor: bgColor }}
            onClick={() => handleCellClick(effort, value)}
            onMouseEnter={() => setHoveredCell(key)}
            onMouseLeave={() => setHoveredCell(null)}
          >
            {count > 0 && (
              <span className="heatmap-cell-count">{count}</span>
            )}
            {hoveredCell === key && count > 0 && (
              <div className="heatmap-tooltip">
                {count} item{count > 1 ? 's' : ''} • WSJF: {wsjf.toFixed(1)}
                <br />
                <small>{cellItems.map(i => i.name).join(', ')}</small>
              </div>
            )}
          </div>
        )
      }
      
      rows.push(
        <React.Fragment key={`row-${value}`}>
          {cells}
        </React.Fragment>
      )
    }
    
    return rows
  }

  return (
    <div className="priority-heatmap">
      <div className="heatmap-header">
        <h2>Priority Heatmap</h2>
        <div className="heatmap-legend">
          <div className="heatmap-legend-item">
            <div className="heatmap-legend-color" style={{ backgroundColor: 'rgba(239, 68, 68, 0.9)' }} />
            <span>Critical</span>
          </div>
          <div className="heatmap-legend-item">
            <div className="heatmap-legend-color" style={{ backgroundColor: 'rgba(249, 115, 22, 0.8)' }} />
            <span>High</span>
          </div>
          <div className="heatmap-legend-item">
            <div className="heatmap-legend-color" style={{ backgroundColor: 'rgba(234, 179, 8, 0.6)' }} />
            <span>Medium</span>
          </div>
          <div className="heatmap-legend-item">
            <div className="heatmap-legend-color" style={{ backgroundColor: 'rgba(34, 197, 94, 0.5)' }} />
            <span>Low</span>
          </div>
        </div>
      </div>

      <div className="heatmap-container">
        <div className="heatmap-y-axis-label">Value (BV + TC + RR) →</div>
        
        <div className="heatmap-grid">
          {renderGrid()}
        </div>
        
        <div className="heatmap-x-labels">
          <div className="heatmap-x-label"></div>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(effort => (
            <div key={effort} className="heatmap-x-label">{effort}</div>
          ))}
        </div>
        
        <div className="heatmap-axis-label">Effort →</div>
      </div>
    </div>
  )
}

export default PriorityHeatmap
