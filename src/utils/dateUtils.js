/**
 * Date utilities for roadmap and timeline views
 */

const padTwo = (value) => String(value).padStart(2, '0')

export const toLocalDateString = (date = new Date()) => {
  if (!date) return ''
  const resolved = date instanceof Date ? date : new Date(date)
  if (!Number.isFinite(resolved.getTime())) return ''
  return `${resolved.getFullYear()}-${padTwo(resolved.getMonth() + 1)}-${padTwo(resolved.getDate())}`
}

export const parseDateInput = (value) => {
  if (!value) return null
  if (value instanceof Date) return value

  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    return new Date(year, month - 1, day)
  }

  const parsed = new Date(value)
  return Number.isFinite(parsed.getTime()) ? parsed : null
}

/**
 * Format date for display
 * @param {string} dateString - ISO date string
 * @param {string} format - 'short' | 'long' | 'month'
 * @returns {string} Formatted date
 */
export const formatDate = (dateString, format = 'short') => {
  if (!dateString) return ''
  const date = parseDateInput(dateString)
  if (!date) return ''
  
  switch (format) {
    case 'long':
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    case 'month':
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        year: 'numeric' 
      })
    case 'short':
    default:
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      })
  }
}

/**
 * Get quarter label from date
 * @param {Date} date - Date object
 * @returns {string} Quarter label (e.g., "Q1 2026")
 */
export const getQuarter = (date) => {
  const quarter = Math.ceil((date.getMonth() + 1) / 3)
  return `Q${quarter} ${date.getFullYear()}`
}

/**
 * Generate array of months between two dates
 * @param {string} startDate - Start ISO date
 * @param {string} endDate - End ISO date
 * @returns {Array} Array of {date, label, quarter} objects
 */
export const getMonthsBetween = (startDate, endDate) => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const months = []
  
  const current = new Date(start.getFullYear(), start.getMonth(), 1)
  
  while (current <= end) {
    months.push({
      date: new Date(current),
      label: current.toLocaleDateString('en-US', { month: 'short' }),
      year: current.getFullYear(),
      quarter: getQuarter(current),
    })
    current.setMonth(current.getMonth() + 1)
  }
  
  return months
}

/**
 * Generate array of quarters between two dates
 * @param {string} startDate - Start ISO date
 * @param {string} endDate - End ISO date
 * @returns {Array} Array of quarter objects
 */
export const getQuartersBetween = (startDate, endDate) => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const quarters = []
  
  let currentYear = start.getFullYear()
  let currentQuarter = Math.ceil((start.getMonth() + 1) / 3)
  
  while (currentYear < end.getFullYear() || 
         (currentYear === end.getFullYear() && currentQuarter <= Math.ceil((end.getMonth() + 1) / 3))) {
    const startMonth = (currentQuarter - 1) * 3
    quarters.push({
      label: `Q${currentQuarter} ${currentYear}`,
      year: currentYear,
      quarter: currentQuarter,
      startDate: new Date(currentYear, startMonth, 1),
      endDate: new Date(currentYear, startMonth + 3, 0),
      months: [
        new Date(currentYear, startMonth, 1).toLocaleDateString('en-US', { month: 'short' }),
        new Date(currentYear, startMonth + 1, 1).toLocaleDateString('en-US', { month: 'short' }),
        new Date(currentYear, startMonth + 2, 1).toLocaleDateString('en-US', { month: 'short' }),
      ],
    })
    
    currentQuarter++
    if (currentQuarter > 4) {
      currentQuarter = 1
      currentYear++
    }
  }
  
  return quarters
}

/**
 * Calculate position and width for a timeline bar
 * @param {string} startDate - Entity start date
 * @param {string} endDate - Entity end date  
 * @param {Date} timelineStart - Timeline start date
 * @param {Date} timelineEnd - Timeline end date
 * @returns {{left: number, width: number}} Position as percentages
 */
export const getTimelinePosition = (startDate, endDate, timelineStart, timelineEnd) => {
  const start = parseDateInput(startDate)
  const end = parseDateInput(endDate)
  if (!start || !end) return { left: 0, width: 0 }
  const totalDuration = timelineEnd - timelineStart
  
  const startOffset = Math.max(0, start - timelineStart)
  const endOffset = Math.min(totalDuration, end - timelineStart)
  
  const left = (startOffset / totalDuration) * 100
  const width = Math.max(2, ((endOffset - startOffset) / totalDuration) * 100)
  
  return { left, width }
}

/**
 * Snap date to nearest week/month boundary
 * @param {Date} date - Date to snap
 * @param {'week' | 'month'} granularity - Snap granularity
 * @returns {Date} Snapped date
 */
export const snapDate = (date, granularity = 'week') => {
  const result = new Date(date)
  
  if (granularity === 'month') {
    result.setDate(1)
  } else {
    // Snap to Monday
    const day = result.getDay()
    const diff = result.getDate() - day + (day === 0 ? -6 : 1)
    result.setDate(diff)
  }
  
  return result
}

/**
 * Add duration to date
 * @param {Date} date - Starting date
 * @param {number} days - Number of days to add
 * @returns {Date} New date
 */
export const addDays = (date, days) => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

/**
 * Get date range for default roadmap view (current quarter + 3 quarters)
 * @returns {{start: Date, end: Date}} Date range
 */
export const getDefaultRoadmapRange = () => {
  const now = new Date()
  const currentQuarter = Math.ceil((now.getMonth() + 1) / 3)
  const startMonth = (currentQuarter - 1) * 3
  
  const start = new Date(now.getFullYear(), startMonth, 1)
  const end = new Date(now.getFullYear(), startMonth + 12, 0) // 4 quarters ahead
  
  return { start, end }
}

/**
 * Check if date is in the past
 * @param {string} dateString - ISO date string
 * @returns {boolean} True if date is before today
 */
export const isPastDue = (dateString) => {
  if (!dateString) return false
  const date = parseDateInput(dateString)
  if (!date) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

/**
 * Get relative time label
 * @param {string} dateString - ISO date string
 * @returns {string} Relative time (e.g., "2 days ago", "in 3 weeks")
 */
export const getRelativeTime = (dateString) => {
  if (!dateString) return ''
  const date = parseDateInput(dateString)
  if (!date) return ''
  const now = new Date()
  const diffMs = date - now
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Tomorrow'
  if (diffDays === -1) return 'Yesterday'
  if (diffDays > 0 && diffDays <= 7) return `In ${diffDays} days`
  if (diffDays < 0 && diffDays >= -7) return `${Math.abs(diffDays)} days ago`
  if (diffDays > 7 && diffDays <= 30) return `In ${Math.round(diffDays / 7)} weeks`
  if (diffDays < -7 && diffDays >= -30) return `${Math.round(Math.abs(diffDays) / 7)} weeks ago`
  
  return formatDate(dateString, 'short')
}

const dateUtilsExports = {
  toLocalDateString,
  parseDateInput,
  formatDate,
  getQuarter,
  getMonthsBetween,
  getQuartersBetween,
  getTimelinePosition,
  snapDate,
  addDays,
  getDefaultRoadmapRange,
  isPastDue,
  getRelativeTime,
}

export default dateUtilsExports
