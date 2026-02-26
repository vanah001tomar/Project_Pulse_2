/**
 * Progress calculation utilities for portfolio hierarchy
 */

import { parseDateInput, toLocalDateString } from './dateUtils'

const STATUS_WEIGHTS = {
  'Planned': 0,
  'In Progress': 0.5,
  'Done': 1,
}

/**
 * Calculate progress for a single entity based on status
 * @param {string} status - Entity status
 * @returns {number} Progress percentage (0-100)
 */
export const getStatusProgress = (status) => {
  return Math.round((STATUS_WEIGHTS[status] ?? 0) * 100)
}

/**
 * Calculate aggregate progress from child entities
 * @param {Array} children - Array of child entities with status
 * @returns {number} Average progress percentage
 */
export const getAggregateProgress = (children) => {
  if (!children || children.length === 0) return 0
  const sum = children.reduce((acc, child) => {
    const weight = STATUS_WEIGHTS[child.status] ?? 0
    return acc + weight
  }, 0)
  return Math.round((sum / children.length) * 100)
}

/**
 * Calculate progress with custom weights per child
 * @param {Array} children - Array of {status, weight} objects
 * @returns {number} Weighted average progress percentage
 */
export const getWeightedProgress = (children) => {
  if (!children || children.length === 0) return 0
  const totalWeight = children.reduce((acc, child) => acc + (child.weight || 1), 0)
  const weightedSum = children.reduce((acc, child) => {
    const statusWeight = STATUS_WEIGHTS[child.status] ?? 0
    return acc + statusWeight * (child.weight || 1)
  }, 0)
  return Math.round((weightedSum / totalWeight) * 100)
}

/**
 * Calculate expected progress based on date range
 * @param {string} startDate - ISO date string
 * @param {string} targetDate - ISO date string
 * @returns {number} Expected progress percentage based on current date
 */
export const getExpectedProgress = (startDate, targetDate) => {
  if (!startDate || !targetDate) return 0
  
  const start = parseDateInput(startDate)
  const end = parseDateInput(targetDate)
  if (!start || !end) return 0
  const now = new Date()
  
  if (now < start) return 0
  if (now > end) return 100
  
  const totalDuration = end - start
  const elapsed = now - start
  
  return Math.round((elapsed / totalDuration) * 100)
}

/**
 * Determine health status based on actual vs expected progress
 * @param {number} actualProgress - Current progress percentage
 * @param {number} expectedProgress - Expected progress percentage
 * @param {boolean} hasBlockers - Whether entity has unresolved blockers
 * @returns {'on-track' | 'at-risk' | 'blocked'} Health status
 */
export const getHealthStatus = (actualProgress, expectedProgress, hasBlockers = false) => {
  if (hasBlockers) return 'blocked'
  
  const difference = expectedProgress - actualProgress
  
  if (difference <= 10) return 'on-track'
  if (difference <= 25) return 'at-risk'
  return 'blocked'
}

/**
 * Calculate burndown data for a set of features over time
 * @param {Array} features - Array of features with status and dates
 * @param {string} startDate - Chart start date
 * @param {string} endDate - Chart end date
 * @returns {Array} Array of {date, planned, actual} data points
 */
export const getBurndownData = (features, startDate, endDate) => {
  const start = parseDateInput(startDate)
  const end = parseDateInput(endDate)
  if (!start || !end) return []
  const totalFeatures = features.length
  
  const data = []
  const current = new Date(start)
  
  while (current <= end) {
    const dateStr = toLocalDateString(current)
    
    // Calculate planned (linear) progress
    const totalDays = (end - start) / (1000 * 60 * 60 * 24)
    const elapsedDays = (current - start) / (1000 * 60 * 60 * 24)
    const plannedRemaining = Math.round(totalFeatures * (1 - elapsedDays / totalDays))
    
    // Calculate actual remaining (features not done by this date)
    const actualRemaining = features.filter((f) => {
      if (f.status !== 'Done') return true
      const completedDate = parseDateInput(f.updatedAt || f.targetDate)
      if (!completedDate) return true
      return completedDate > current
    }).length
    
    data.push({
      date: dateStr,
      planned: plannedRemaining,
      actual: current <= new Date() ? actualRemaining : null,
    })
    
    current.setDate(current.getDate() + 7) // Weekly data points
  }
  
  return data
}

const progressExports = {
  getStatusProgress,
  getAggregateProgress,
  getWeightedProgress,
  getExpectedProgress,
  getHealthStatus,
  getBurndownData,
}

export default progressExports
