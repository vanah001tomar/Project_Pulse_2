/**
 * WSJF (Weighted Shortest Job First) calculation utilities
 */

/**
 * Calculate WSJF score
 * WSJF = (Business Value + Time Criticality + Risk Reduction) / Effort
 * 
 * @param {Object} entity - Entity with WSJF fields
 * @param {number} entity.businessValue - Business value score (1-10)
 * @param {number} entity.timeCriticality - Time criticality score (1-10)
 * @param {number} entity.riskReduction - Risk reduction / opportunity enablement (1-10)
 * @param {number} entity.effort - Job size / effort (1-10)
 * @returns {number} WSJF score rounded to 2 decimal places
 */
export const calculateWSJF = (entity) => {
  const { 
    businessValue = 0, 
    timeCriticality = 0, 
    riskReduction = 0, 
    effort = 1 
  } = entity

  if (!effort || effort === 0) return 0
  
  const costOfDelay = businessValue + timeCriticality + riskReduction
  const wsjf = costOfDelay / effort
  
  return Math.round(wsjf * 100) / 100
}

/**
 * Get WSJF priority tier
 * @param {number} wsjfScore - WSJF score
 * @returns {'critical' | 'high' | 'medium' | 'low'} Priority tier
 */
export const getWSJFTier = (wsjfScore) => {
  if (wsjfScore >= 6) return 'critical'
  if (wsjfScore >= 4) return 'high'
  if (wsjfScore >= 2) return 'medium'
  return 'low'
}

/**
 * Get color for WSJF score
 * @param {number} wsjfScore - WSJF score
 * @returns {string} CSS color value
 */
export const getWSJFColor = (wsjfScore) => {
  if (wsjfScore >= 6) return '#ef4444' // red - critical
  if (wsjfScore >= 4) return '#f97316' // orange - high
  if (wsjfScore >= 2) return '#eab308' // yellow - medium
  return '#22c55e' // green - low priority (can wait)
}

/**
 * Get heatmap color based on value and effort position
 * @param {number} value - Combined value (BV + TC + RR)
 * @param {number} effort - Effort score
 * @returns {string} CSS color with opacity
 */
export const getHeatmapColor = (value, effort) => {
  const wsjf = effort > 0 ? value / effort : 0
  
  // Higher WSJF = higher priority = more intense color
  if (wsjf >= 6) return 'rgba(239, 68, 68, 0.9)'  // red
  if (wsjf >= 4) return 'rgba(249, 115, 22, 0.8)' // orange
  if (wsjf >= 2) return 'rgba(234, 179, 8, 0.6)'  // yellow
  if (wsjf >= 1) return 'rgba(34, 197, 94, 0.5)'  // light green
  return 'rgba(34, 197, 94, 0.3)' // very light green
}

/**
 * Sort entities by WSJF score (highest first)
 * @param {Array} entities - Array of entities with wsjfScore
 * @returns {Array} Sorted array
 */
export const sortByWSJF = (entities) => {
  return [...entities].sort((a, b) => (b.wsjfScore || 0) - (a.wsjfScore || 0))
}

/**
 * Rank entities and add rank number
 * @param {Array} entities - Array of entities with wsjfScore
 * @returns {Array} Sorted array with rank property added
 */
export const rankByWSJF = (entities) => {
  const sorted = sortByWSJF(entities)
  return sorted.map((entity, index) => ({
    ...entity,
    rank: index + 1,
    tier: getWSJFTier(entity.wsjfScore || 0),
  }))
}

/**
 * Group entities into priority buckets
 * @param {Array} entities - Array of entities with wsjfScore
 * @returns {Object} Grouped entities by tier
 */
export const groupByPriority = (entities) => {
  return entities.reduce((acc, entity) => {
    const tier = getWSJFTier(entity.wsjfScore || 0)
    if (!acc[tier]) acc[tier] = []
    acc[tier].push(entity)
    return acc
  }, { critical: [], high: [], medium: [], low: [] })
}

/**
 * Calculate value score (Cost of Delay)
 * @param {Object} entity - Entity with value fields
 * @returns {number} Total value score
 */
export const getValueScore = (entity) => {
  const { businessValue = 0, timeCriticality = 0, riskReduction = 0 } = entity
  return businessValue + timeCriticality + riskReduction
}

/**
 * Get suggested priority based on WSJF
 * @param {Array} entities - All entities to prioritize
 * @returns {Array} Entities with suggested order
 */
export const getSuggestedPriority = (entities) => {
  const ranked = rankByWSJF(entities)
  
  return ranked.map((entity, index) => ({
    ...entity,
    suggestedOrder: index + 1,
    priorityChange: entity.currentOrder 
      ? entity.currentOrder - (index + 1) 
      : 0,
  }))
}

/**
 * Validate WSJF field values
 * @param {Object} values - WSJF field values
 * @returns {{valid: boolean, errors: Object}} Validation result
 */
export const validateWSJFValues = (values) => {
  const errors = {}
  const { businessValue, timeCriticality, riskReduction, effort } = values
  
  const validateField = (value, name) => {
    if (value === undefined || value === null) {
      errors[name] = 'Required'
    } else if (value < 1 || value > 10) {
      errors[name] = 'Must be between 1 and 10'
    } else if (!Number.isInteger(value)) {
      errors[name] = 'Must be a whole number'
    }
  }
  
  validateField(businessValue, 'businessValue')
  validateField(timeCriticality, 'timeCriticality')
  validateField(riskReduction, 'riskReduction')
  validateField(effort, 'effort')
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

const wsjfExports = {
  calculateWSJF,
  getWSJFTier,
  getWSJFColor,
  getHeatmapColor,
  sortByWSJF,
  rankByWSJF,
  groupByPriority,
  getValueScore,
  getSuggestedPriority,
  validateWSJFValues,
}

export default wsjfExports
