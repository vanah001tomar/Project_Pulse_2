import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getRelativeTime, toLocalDateString } from '../utils/dateUtils'
import portfolioApi from '../services/portfolioApi'

// Status flow constants
const STATUS = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
}

const formatDisplayDate = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return ''
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const normalizeTheme = (theme) => ({
  ...theme,
  name: theme.name || theme.title || '',
  status: theme.status || STATUS.PLANNED,
  description: theme.description || '',
  color: theme.color || '#6366f1',
})

const normalizeEpic = (epic) => ({
  ...epic,
  name: epic.name || epic.title || '',
  status: epic.status || STATUS.PLANNED,
  description: epic.description || '',
  owner: epic.owner || '',
  startDate: epic.startDate || '',
  targetDate: epic.targetDate || '',
  businessValue: toNumber(epic.businessValue, 5),
  timeCriticality: toNumber(epic.timeCriticality, 5),
  riskReduction: toNumber(epic.riskReduction, 5),
  effort: toNumber(epic.effort, 5),
  wsjfScore: toNumber(epic.wsjfScore, calculateWSJF(epic)),
})

const normalizeFeature = (feature) => ({
  ...feature,
  name: feature.name || feature.title || '',
  status: feature.status || STATUS.PLANNED,
  description: feature.description || '',
  owner: feature.owner || '',
  startDate: feature.startDate || '',
  targetDate: feature.targetDate || '',
  completedDate: feature.completedDate || null,
  businessValue: toNumber(feature.businessValue, 5),
  timeCriticality: toNumber(feature.timeCriticality, 5),
  riskReduction: toNumber(feature.riskReduction, 5),
  effort: toNumber(feature.effort, 3),
  wsjfScore: toNumber(feature.wsjfScore, calculateWSJF(feature)),
  blockedBy: Array.isArray(feature.blockedBy) ? feature.blockedBy : [],
})

const normalizeNote = (note) => ({
  ...note,
  detail: note.detail || '',
  category: note.category || 'Note',
  createdAt: formatDisplayDate(note.createdAt),
})

const normalizeSuggestion = (suggestion) => ({
  ...suggestion,
  detail: suggestion.detail || '',
  category: suggestion.category || 'Other',
  likeCount: toNumber(suggestion.likeCount, 0),
  liked: Boolean(suggestion.liked),
  createdAt: formatDisplayDate(suggestion.createdAt),
})

const normalizeActivity = (activity) => ({
  id: activity.id,
  epicId: activity.epicId,
  entityType: activity.entityType,
  entityId: activity.entityId,
  text: activity.message || activity.text || '',
  date: activity.occurredAt ? getRelativeTime(activity.occurredAt) : activity.date || 'Just now',
})

// Helper to calculate WSJF score
const calculateWSJF = (entity) => {
  const { businessValue = 0, timeCriticality = 0, riskReduction = 0, effort = 1 } = entity
  if (!effort || effort === 0) return 0
  return Math.round(((businessValue + timeCriticality + riskReduction) / effort) * 100) / 100
}

// Status progress weights
const STATUS_WEIGHTS = {
  [STATUS.PLANNED]: 0,
  [STATUS.IN_PROGRESS]: 0.5,
  [STATUS.DONE]: 1,
}

const buildLocalActivity = ({ epicId, entityType, entityId, message }) => ({
  id: Date.now(),
  epicId,
  entityType,
  entityId,
  text: message,
  date: 'Just now',
})

const usePortfolioStore = create(
  persist(
    (set, get) => ({
      // State
      themes: [],
      epics: [],
      features: [],
      activity: [],
      activityEpicId: null,
      notes: [],
      suggestions: [],
      loading: {
        portfolio: false,
        notes: false,
        suggestions: false,
        activity: false,
        saving: false,
      },
      error: null,
      isPortfolioLoaded: false,

      clearError: () => set({ error: null }),

      loadPortfolio: async () => {
        if (get().loading.portfolio) return
        set((state) => ({
          loading: { ...state.loading, portfolio: true },
          error: null,
        }))
        try {
          const themes = await portfolioApi.listThemes()
          const normalizedThemes = (themes || []).map(normalizeTheme)

          const epicGroups = await Promise.all(
            normalizedThemes.map((theme) => portfolioApi.listEpics(theme.id))
          )
          const epics = epicGroups.flat()
          const normalizedEpics = (epics || []).map(normalizeEpic)

          const featureGroups = await Promise.all(
            normalizedEpics.map((epic) => portfolioApi.listFeatures(epic.id))
          )
          const features = featureGroups.flat()

          set((state) => ({
            themes: normalizedThemes,
            epics: normalizedEpics,
            features: (features || []).map(normalizeFeature),
            loading: { ...state.loading, portfolio: false },
            isPortfolioLoaded: true,
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, portfolio: false },
            error: error?.message || 'Unable to load portfolio data.',
          }))
        }
      },

      loadEpicDetails: async (epicId) => {
        const epic = get().epics.find((item) => item.id === epicId)
        if (!epic) return
        set((state) => ({
          loading: {
            ...state.loading,
            notes: true,
            suggestions: true,
            activity: true,
          },
          error: null,
        }))
        try {
          const [notes, suggestions, activity] = await Promise.all([
            portfolioApi.listNotes(epic.themeId, epic.id),
            portfolioApi.listSuggestions(epic.themeId, epic.id),
            portfolioApi.listActivity(epic.themeId, epic.id),
          ])

          set((state) => ({
            notes: [
              ...state.notes.filter((note) => note.epicId !== epic.id),
              ...(notes || []).map(normalizeNote),
            ],
            suggestions: [
              ...state.suggestions.filter((suggestion) => suggestion.epicId !== epic.id),
              ...(suggestions || []).map(normalizeSuggestion),
            ],
            activity: (activity || []).map(normalizeActivity),
            activityEpicId: epic.id,
            loading: {
              ...state.loading,
              notes: false,
              suggestions: false,
              activity: false,
            },
          }))
        } catch (error) {
          set((state) => ({
            loading: {
              ...state.loading,
              notes: false,
              suggestions: false,
              activity: false,
            },
            error: error?.message || 'Unable to load epic details.',
          }))
        }
      },

      // ============ THEME ACTIONS ============
      addTheme: async (theme) => {
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          const created = await portfolioApi.createTheme(theme)
          const normalized = normalizeTheme(created)
          set((state) => ({
            themes: [normalized, ...state.themes],
            loading: { ...state.loading, saving: false },
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to create theme.',
          }))
        }
      },

      updateTheme: async (id, updates) => {
        const previous = get().themes.find((theme) => theme.id === id)
        if (!previous) return
        const optimistic = normalizeTheme({ ...previous, ...updates })
        set((state) => ({
          themes: state.themes.map((theme) => (theme.id === id ? optimistic : theme)),
          error: null,
        }))
        try {
          const updated = await portfolioApi.updateTheme(id, updates)
          const normalized = normalizeTheme(updated)
          set((state) => ({
            themes: state.themes.map((theme) => (theme.id === id ? normalized : theme)),
          }))
        } catch (error) {
          set((state) => ({
            themes: state.themes.map((theme) => (theme.id === id ? previous : theme)),
            error: error?.message || 'Unable to update theme.',
          }))
        }
      },

      deleteTheme: async (id) => {
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          await portfolioApi.deleteTheme(id)
          set((state) => {
            const epicIds = state.epics.filter((epic) => epic.themeId === id).map((epic) => epic.id)
            return {
              themes: state.themes.filter((theme) => theme.id !== id),
              epics: state.epics.filter((epic) => epic.themeId !== id),
              features: state.features.filter((feature) => !epicIds.includes(feature.epicId)),
              loading: { ...state.loading, saving: false },
            }
          })
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to delete theme.',
          }))
        }
      },

      // ============ EPIC ACTIONS ============
      addEpic: async (epic) => {
        const { themeId, wsjfScore, createdAt, updatedAt, ...payload } = epic || {}
        if (!themeId) {
          set({ error: 'Theme is required to create an epic.' })
          return
        }
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          const created = await portfolioApi.createEpic(themeId, payload)
          const normalized = normalizeEpic(created)
          set((state) => ({
            epics: [normalized, ...state.epics],
            loading: { ...state.loading, saving: false },
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to create epic.',
          }))
        }
      },

      updateEpic: async (id, updates) => {
        const previous = get().epics.find((epic) => epic.id === id)
        if (!previous) return
        const optimistic = normalizeEpic({ ...previous, ...updates })
        set((state) => ({
          epics: state.epics.map((epic) => (epic.id === id ? optimistic : epic)),
          error: null,
        }))
        try {
          const updated = await portfolioApi.updateEpic(previous.themeId, id, updates)
          const normalized = normalizeEpic(updated)
          set((state) => ({
            epics: state.epics.map((epic) => (epic.id === id ? normalized : epic)),
          }))
        } catch (error) {
          set((state) => ({
            epics: state.epics.map((epic) => (epic.id === id ? previous : epic)),
            error: error?.message || 'Unable to update epic.',
          }))
        }
      },

      deleteEpic: async (id) => {
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          const previous = get().epics.find((epic) => epic.id === id)
          if (!previous) {
            set((state) => ({ loading: { ...state.loading, saving: false } }))
            return
          }
          await portfolioApi.deleteEpic(previous.themeId, id)
          set((state) => ({
            epics: state.epics.filter((epic) => epic.id !== id),
            features: state.features.filter((feature) => feature.epicId !== id),
            loading: { ...state.loading, saving: false },
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to delete epic.',
          }))
        }
      },

      moveEpic: (epicId, newThemeId) => set((state) => ({
        epics: state.epics.map((e) =>
          e.id === epicId ? { ...e, themeId: newThemeId, updatedAt: toLocalDateString() } : e
        ),
      })),

      // ============ FEATURE ACTIONS ============
      addFeature: async (feature) => {
        const { epicId, wsjfScore, createdAt, updatedAt, ...payload } = feature || {}
        if (!epicId) {
          set({ error: 'Epic is required to create a feature.' })
          return
        }
        const epic = get().epics.find((item) => item.id === epicId)
        if (!epic) {
          set({ error: 'Epic not found for this feature.' })
          return
        }
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          const created = await portfolioApi.createFeature(epic.themeId, epicId, payload)
          const normalized = normalizeFeature(created)
          set((state) => ({
            features: [normalized, ...state.features],
            loading: { ...state.loading, saving: false },
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to create feature.',
          }))
        }
      },

      updateFeature: async (id, updates) => {
        const previous = get().features.find((feature) => feature.id === id)
        if (!previous) return
        const optimistic = normalizeFeature({ ...previous, ...updates })
        if (updates.status === 'Done' && previous.status !== 'Done') {
          optimistic.completedDate = toLocalDateString()
        } else if (updates.status && updates.status !== 'Done' && previous.status === 'Done') {
          optimistic.completedDate = null
        }
        set((state) => ({
          features: state.features.map((feature) => (feature.id === id ? optimistic : feature)),
          error: null,
        }))
        try {
          const updated = await portfolioApi.updateFeature(previous.epicId, id, updates)
          const normalized = normalizeFeature(updated)
          set((state) => ({
            features: state.features.map((feature) => (feature.id === id ? normalized : feature)),
          }))
        } catch (error) {
          set((state) => ({
            features: state.features.map((feature) => (feature.id === id ? previous : feature)),
            error: error?.message || 'Unable to update feature.',
          }))
        }
      },

      deleteFeature: async (id) => {
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          const previous = get().features.find((feature) => feature.id === id)
          if (!previous) {
            set((state) => ({ loading: { ...state.loading, saving: false } }))
            return
          }
          await portfolioApi.deleteFeature(previous.epicId, id)
          set((state) => ({
            features: state.features
              .filter((feature) => feature.id !== id)
              .map((feature) => ({
                ...feature,
                blockedBy: feature.blockedBy.filter((blockerId) => blockerId !== id),
              })),
            loading: { ...state.loading, saving: false },
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to delete feature.',
          }))
        }
      },

      moveFeature: (featureId, newEpicId) => set((state) => ({
        features: state.features.map((f) =>
          f.id === featureId ? { ...f, epicId: newEpicId, updatedAt: toLocalDateString() } : f
        ),
      })),

      setFeatureStatus: async (id, status) => {
        await get().updateFeature(id, { status })
      },

      // ============ DEPENDENCY ACTIONS ============
      addDependency: async (featureId, blockedById) => {
        const feature = get().features.find((item) => item.id === featureId)
        if (!feature) return
        if (feature.blockedBy.includes(blockedById)) return
        await get().updateDependencies(featureId, [...feature.blockedBy, blockedById])
      },

      removeDependency: async (featureId, blockedById) => {
        const feature = get().features.find((item) => item.id === featureId)
        if (!feature) return
        await get().updateDependencies(
          featureId,
          feature.blockedBy.filter((id) => id !== blockedById)
        )
      },

      updateDependencies: async (featureId, blockedBy) => {
        const previous = get().features.find((feature) => feature.id === featureId)
        if (!previous) return
        const optimistic = normalizeFeature({ ...previous, blockedBy })
        set((state) => ({
          features: state.features.map((feature) =>
            feature.id === featureId ? optimistic : feature
          ),
          error: null,
        }))
        try {
          const updated = await portfolioApi.updateDependencies(previous.epicId, featureId, blockedBy)
          const normalized = normalizeFeature(updated)
          set((state) => ({
            features: state.features.map((feature) =>
              feature.id === featureId ? normalized : feature
            ),
          }))
        } catch (error) {
          set((state) => ({
            features: state.features.map((feature) =>
              feature.id === featureId ? previous : feature
            ),
            error: error?.message || 'Unable to update dependencies.',
          }))
        }
      },

      // ============ NOTE ACTIONS ============
      addNote: async (note) => {
        const { epicId, ...payload } = note || {}
        if (!epicId) {
          set({ error: 'Epic is required to create a note.' })
          return
        }
        const epic = get().epics.find((item) => item.id === epicId)
        if (!epic) {
          set({ error: 'Epic not found for this note.' })
          return
        }
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          const created = await portfolioApi.createNote(epic.themeId, epicId, payload)
          const normalized = normalizeNote(created)
          set((state) => ({
            notes: [normalized, ...state.notes],
            activity:
              state.activityEpicId === epicId
                ? [buildLocalActivity({
                    epicId,
                    entityType: 'note',
                    entityId: normalized.id,
                    message: `New ${normalized.category?.toLowerCase() || 'note'} posted: "${normalized.title}".`,
                  }), ...state.activity].slice(0, 20)
                : state.activity,
            loading: { ...state.loading, saving: false },
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to create note.',
          }))
        }
      },

      updateNote: (id, updates) => set((state) => ({
        notes: state.notes.map((n) =>
          n.id === id ? { ...n, ...updates } : n
        ),
      })),

      deleteNote: async (id) => {
        const note = get().notes.find((item) => item.id === id)
        if (!note) return
        const epic = get().epics.find((item) => item.id === note.epicId)
        if (!epic) return
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          await portfolioApi.deleteNote(epic.themeId, epic.id, id)
          set((state) => ({
            notes: state.notes.filter((item) => item.id !== id),
            loading: { ...state.loading, saving: false },
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to delete note.',
          }))
        }
      },

      // ============ SUGGESTION ACTIONS ============
      addSuggestion: async (suggestion) => {
        const { epicId, ...payload } = suggestion || {}
        if (!epicId) {
          set({ error: 'Epic is required to create a suggestion.' })
          return
        }
        const epic = get().epics.find((item) => item.id === epicId)
        if (!epic) {
          set({ error: 'Epic not found for this suggestion.' })
          return
        }
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          const created = await portfolioApi.createSuggestion(epic.themeId, epicId, payload)
          const normalized = normalizeSuggestion(created)
          set((state) => ({
            suggestions: [normalized, ...state.suggestions],
            activity:
              state.activityEpicId === epicId
                ? [buildLocalActivity({
                    epicId,
                    entityType: 'suggestion',
                    entityId: normalized.id,
                    message: `New suggestion submitted: "${normalized.title}".`,
                  }), ...state.activity].slice(0, 20)
                : state.activity,
            loading: { ...state.loading, saving: false },
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to create suggestion.',
          }))
        }
      },

      updateSuggestion: (id, updates) => set((state) => ({
        suggestions: state.suggestions.map((s) =>
          s.id === id ? { ...s, ...updates } : s
        ),
      })),

      deleteSuggestion: async (id) => {
        set((state) => ({
          loading: { ...state.loading, saving: true },
          error: null,
        }))
        try {
          await portfolioApi.deleteSuggestion(id)
          set((state) => ({
            suggestions: state.suggestions.filter((item) => item.id !== id),
            loading: { ...state.loading, saving: false },
          }))
        } catch (error) {
          set((state) => ({
            loading: { ...state.loading, saving: false },
            error: error?.message || 'Unable to delete suggestion.',
          }))
        }
      },

      toggleSuggestionLike: async (id) => {
        const previous = get().suggestions.find((item) => item.id === id)
        if (!previous) return
        const nextLiked = !previous.liked
        const nextCount = Math.max(0, previous.likeCount + (nextLiked ? 1 : -1))
        set((state) => ({
          suggestions: state.suggestions.map((item) =>
            item.id === id ? { ...item, liked: nextLiked, likeCount: nextCount } : item
          ),
          error: null,
        }))
        try {
          const updated = await portfolioApi.toggleSuggestionLike(id, nextLiked)
          const normalized = normalizeSuggestion(updated)
          set((state) => ({
            suggestions: state.suggestions.map((item) =>
              item.id === id ? normalized : item
            ),
            activity:
              state.activityEpicId === normalized.epicId
                ? [buildLocalActivity({
                    epicId: normalized.epicId,
                    entityType: 'suggestion',
                    entityId: normalized.id,
                    message: nextLiked
                      ? `Suggestion "${normalized.title}" received a like.`
                      : `Suggestion "${normalized.title}" had a like removed.`,
                  }), ...state.activity].slice(0, 20)
                : state.activity,
          }))
        } catch (error) {
          set((state) => ({
            suggestions: state.suggestions.map((item) =>
              item.id === id ? previous : item
            ),
            error: error?.message || 'Unable to update suggestion like.',
          }))
        }
      },

      // ============ COMPUTED VALUES ============
      
      // Get all epics for a theme
      getEpicsByTheme: (themeId) => {
        return get().epics.filter((e) => e.themeId === themeId)
      },

      // Get all features for an epic
      getFeaturesByEpic: (epicId) => {
        return get().features.filter((f) => f.epicId === epicId)
      },

      // Get feature by ID
      getFeatureById: (id) => {
        return get().features.find((f) => f.id === id)
      },

      // Get epic by ID
      getEpicById: (id) => {
        return get().epics.find((e) => e.id === id)
      },

      // Get theme by ID
      getThemeById: (id) => {
        return get().themes.find((t) => t.id === id)
      },

      // Get notes for an epic
      getNotesByEpic: (epicId) => {
        return get().notes.filter((n) => n.epicId === epicId)
      },

      // Get suggestions for an epic
      getSuggestionsByEpic: (epicId) => {
        return get().suggestions.filter((s) => s.epicId === epicId)
      },

      // Get activity for an epic
      getActivityByEpic: (epicId) => {
        return get().activity.filter((a) => a.epicId === epicId)
      },

      // Calculate feature progress (based on status)
      getFeatureProgress: (featureId) => {
        const feature = get().features.find((f) => f.id === featureId)
        if (!feature) return 0
        return Math.round((STATUS_WEIGHTS[feature.status] ?? 0) * 100)
      },

      // Calculate epic progress (average of features)
      getEpicProgress: (epicId) => {
        const features = get().features.filter((f) => f.epicId === epicId)
        if (!features.length) {
          const epic = get().epics.find((e) => e.id === epicId)
          return Math.round((STATUS_WEIGHTS[epic?.status] ?? 0) * 100)
        }
        const sum = features.reduce((acc, f) => acc + (STATUS_WEIGHTS[f.status] ?? 0), 0)
        return Math.round((sum / features.length) * 100)
      },

      // Calculate theme progress (average of epics)
      getThemeProgress: (themeId) => {
        const epics = get().epics.filter((e) => e.themeId === themeId)
        if (!epics.length) {
          const theme = get().themes.find((t) => t.id === themeId)
          return Math.round((STATUS_WEIGHTS[theme?.status] ?? 0) * 100)
        }
        const sum = epics.reduce((acc, e) => acc + get().getEpicProgress(e.id), 0)
        return Math.round(sum / epics.length)
      },

      // Get overall portfolio progress
      getOverallProgress: () => {
        const themes = get().themes
        if (!themes.length) return 0
        const sum = themes.reduce((acc, t) => acc + get().getThemeProgress(t.id), 0)
        return Math.round(sum / themes.length)
      },

      // Get ranked backlog (sorted by WSJF score)
      getRankedEpics: () => {
        return [...get().epics].sort((a, b) => (b.wsjfScore || 0) - (a.wsjfScore || 0))
      },

      getRankedFeatures: () => {
        return [...get().features].sort((a, b) => (b.wsjfScore || 0) - (a.wsjfScore || 0))
      },

      // Get health status for an entity
      getEntityHealth: (entityType, entityId) => {
        let progress = 0
        let targetDate = null
        
        switch (entityType) {
          case 'theme':
            progress = get().getThemeProgress(entityId)
            break
          case 'epic':
            progress = get().getEpicProgress(entityId)
            const epic = get().epics.find((e) => e.id === entityId)
            targetDate = epic?.targetDate
            break
          case 'feature':
            progress = get().getFeatureProgress(entityId)
            const feature = get().features.find((f) => f.id === entityId)
            targetDate = feature?.targetDate
            // Check for blockers
            if (feature?.blockedBy.length > 0) {
              const unresolvedBlockers = feature.blockedBy.filter((bId) => {
                const blocker = get().features.find((f) => f.id === bId)
                return blocker && blocker.status !== STATUS.DONE
              })
              if (unresolvedBlockers.length > 0) return 'blocked'
            }
            break
          default:
            return 'on-track'
        }

        // Check if overdue
        if (targetDate) {
          const target = new Date(targetDate)
          const now = new Date()
          const totalDuration = target - new Date(targetDate.replace(/\d{2}$/, '01'))
          const elapsed = now - new Date(targetDate.replace(/\d{2}$/, '01'))
          const expectedProgress = Math.min(100, Math.round((elapsed / totalDuration) * 100))
          
          if (now > target && progress < 100) return 'blocked'
          if (progress < expectedProgress - 25) return 'blocked'
          if (progress < expectedProgress - 10) return 'at-risk'
        }

        return 'on-track'
      },

      // Get features blocking a feature
      getBlockers: (featureId) => {
        const feature = get().features.find((f) => f.id === featureId)
        if (!feature) return []
        return feature.blockedBy
          .map((bId) => get().features.find((f) => f.id === bId))
          .filter(Boolean)
      },

      // Get features blocked by a feature
      getBlockedFeatures: (featureId) => {
        return get().features.filter((f) => f.blockedBy.includes(featureId))
      },

      // Get dependencies for an epic (all feature dependencies)
      getEpicDependencies: (epicId) => {
        const features = get().features.filter((f) => f.epicId === epicId)
        const dependencies = []
        
        features.forEach((feature) => {
          feature.blockedBy.forEach((blockerId) => {
            const blocker = get().features.find((f) => f.id === blockerId)
            if (blocker) {
              dependencies.push({
                feature,
                blocker,
                resolved: blocker.status === STATUS.DONE,
              })
            }
          })
        })
        
        return dependencies
      },

      // Get hierarchy tree data
      getHierarchyTree: () => {
        const themes = get().themes
        const epics = get().epics
        const features = get().features

        return themes.map((theme) => ({
          ...theme,
          type: 'theme',
          progress: get().getThemeProgress(theme.id),
          children: epics
            .filter((e) => e.themeId === theme.id)
            .map((epic) => ({
              ...epic,
              type: 'epic',
              progress: get().getEpicProgress(epic.id),
              children: features
                .filter((f) => f.epicId === epic.id)
                .map((feature) => ({
                  ...feature,
                  type: 'feature',
                  progress: get().getFeatureProgress(feature.id),
                  health: get().getEntityHealth('feature', feature.id),
                })),
            })),
        }))
      },
    }),
    {
      name: 'pp_portfolio',
      version: 4,
      migrate: (persistedState) => ({
        ...persistedState,
        themes: [],
        epics: [],
        features: [],
        notes: [],
        suggestions: [],
        activity: [],
        activityEpicId: null,
        loading: {
          portfolio: false,
          notes: false,
          suggestions: false,
          activity: false,
          saving: false,
        },
        error: null,
        isPortfolioLoaded: false,
      }),
    }
  )
)

export { STATUS, calculateWSJF }
export default usePortfolioStore
