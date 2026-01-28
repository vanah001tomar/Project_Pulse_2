/**
 * Status flow definitions and constants
 */

// Portfolio entity statuses
export const STATUS = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
}

// Status order for sorting
export const STATUS_ORDER = {
  [STATUS.IN_PROGRESS]: 0,
  [STATUS.PLANNED]: 1,
  [STATUS.DONE]: 2,
}

// Valid status transitions
export const STATUS_TRANSITIONS = {
  [STATUS.PLANNED]: [STATUS.IN_PROGRESS],
  [STATUS.IN_PROGRESS]: [STATUS.PLANNED, STATUS.DONE],
  [STATUS.DONE]: [STATUS.IN_PROGRESS],
}

// Status display configuration
export const STATUS_CONFIG = {
  [STATUS.PLANNED]: {
    label: 'Planned',
    color: '#6b7280',
    bgColor: '#f3f4f6',
    icon: '○',
  },
  [STATUS.IN_PROGRESS]: {
    label: 'In Progress',
    color: '#3b82f6',
    bgColor: '#dbeafe',
    icon: '◐',
  },
  [STATUS.DONE]: {
    label: 'Done',
    color: '#22c55e',
    bgColor: '#dcfce7',
    icon: '●',
  },
}

// Health status configuration
export const HEALTH_STATUS = {
  ON_TRACK: 'on-track',
  AT_RISK: 'at-risk',
  BLOCKED: 'blocked',
}

export const HEALTH_CONFIG = {
  [HEALTH_STATUS.ON_TRACK]: {
    label: 'On Track',
    color: '#22c55e',
    bgColor: '#dcfce7',
    icon: '●',
  },
  [HEALTH_STATUS.AT_RISK]: {
    label: 'At Risk',
    color: '#f59e0b',
    bgColor: '#fef3c7',
    icon: '◐',
  },
  [HEALTH_STATUS.BLOCKED]: {
    label: 'Blocked',
    color: '#ef4444',
    bgColor: '#fee2e2',
    icon: '○',
  },
}

// Entity types
export const ENTITY_TYPES = {
  THEME: 'theme',
  INITIATIVE: 'initiative',
  EPIC: 'epic',
  FEATURE: 'feature',
}

// Entity type display names
export const ENTITY_LABELS = {
  [ENTITY_TYPES.THEME]: 'Theme',
  [ENTITY_TYPES.INITIATIVE]: 'Initiative',
  [ENTITY_TYPES.EPIC]: 'Epic',
  [ENTITY_TYPES.FEATURE]: 'Feature',
}

// Entity type plural labels
export const ENTITY_LABELS_PLURAL = {
  [ENTITY_TYPES.THEME]: 'Themes',
  [ENTITY_TYPES.INITIATIVE]: 'Initiatives',
  [ENTITY_TYPES.EPIC]: 'Epics',
  [ENTITY_TYPES.FEATURE]: 'Features',
}

// Entity hierarchy
export const ENTITY_HIERARCHY = [
  ENTITY_TYPES.THEME,
  ENTITY_TYPES.INITIATIVE,
  ENTITY_TYPES.EPIC,
  ENTITY_TYPES.FEATURE,
]

// Get parent type for an entity type
export const getParentType = (entityType) => {
  const index = ENTITY_HIERARCHY.indexOf(entityType)
  return index > 0 ? ENTITY_HIERARCHY[index - 1] : null
}

// Get child type for an entity type
export const getChildType = (entityType) => {
  const index = ENTITY_HIERARCHY.indexOf(entityType)
  return index < ENTITY_HIERARCHY.length - 1 ? ENTITY_HIERARCHY[index + 1] : null
}

// Check if status transition is valid
export const isValidTransition = (fromStatus, toStatus) => {
  const validTargets = STATUS_TRANSITIONS[fromStatus] || []
  return validTargets.includes(toStatus)
}

// Get all valid next statuses
export const getValidNextStatuses = (currentStatus) => {
  return STATUS_TRANSITIONS[currentStatus] || []
}

// User roles
export const ROLES = {
  EXEC: 'exec',
  PRODUCT: 'product',
  DELIVERY: 'delivery',
}

export const ROLE_CONFIG = {
  [ROLES.EXEC]: {
    label: 'Executive',
    description: 'Roadmap and outcomes focused',
    defaultView: '/portfolio/roadmap',
    visibleViews: ['roadmap', 'progress'],
  },
  [ROLES.PRODUCT]: {
    label: 'Product',
    description: 'Epics and prioritization focused',
    defaultView: '/portfolio',
    visibleViews: ['portfolio', 'priority', 'roadmap'],
  },
  [ROLES.DELIVERY]: {
    label: 'Delivery',
    description: 'Features and progress focused',
    defaultView: '/portfolio/progress',
    visibleViews: ['portfolio', 'progress', 'dependencies'],
  },
}

// Default theme colors for new themes
export const THEME_COLORS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#14b8a6', // Teal
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
]

const statusFlowExports = {
  STATUS,
  STATUS_ORDER,
  STATUS_TRANSITIONS,
  STATUS_CONFIG,
  HEALTH_STATUS,
  HEALTH_CONFIG,
  ENTITY_TYPES,
  ENTITY_LABELS,
  ENTITY_LABELS_PLURAL,
  ENTITY_HIERARCHY,
  getParentType,
  getChildType,
  isValidTransition,
  getValidNextStatuses,
  ROLES,
  ROLE_CONFIG,
  THEME_COLORS,
}

export default statusFlowExports
