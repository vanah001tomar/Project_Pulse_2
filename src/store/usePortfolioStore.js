import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Status flow constants
const STATUS = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
}

// Default sample data
const defaultThemes = [
  {
    id: 1,
    name: 'Customer Experience',
    description: 'Improve end-to-end customer journey and satisfaction',
    status: STATUS.IN_PROGRESS,
    color: '#6366f1',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-15',
  },
  {
    id: 2,
    name: 'Operational Excellence',
    description: 'Streamline internal processes and reduce costs',
    status: STATUS.PLANNED,
    color: '#10b981',
    createdAt: '2026-01-05',
    updatedAt: '2026-01-10',
  },
]

const defaultInitiatives = [
  {
    id: 1,
    themeId: 1,
    name: 'Digital Self-Service',
    description: 'Enable customers to resolve issues independently',
    status: STATUS.IN_PROGRESS,
    startDate: '2026-01-15',
    targetDate: '2026-06-30',
    owner: 'Product Team',
    createdAt: '2026-01-10',
    updatedAt: '2026-01-15',
  },
  {
    id: 2,
    themeId: 1,
    name: 'Personalization Engine',
    description: 'Deliver tailored experiences based on user behavior',
    status: STATUS.PLANNED,
    startDate: '2026-04-01',
    targetDate: '2026-09-30',
    owner: 'Data Team',
    createdAt: '2026-01-12',
    updatedAt: '2026-01-12',
  },
  {
    id: 3,
    themeId: 2,
    name: 'Process Automation',
    description: 'Automate repetitive manual tasks',
    status: STATUS.PLANNED,
    startDate: '2026-03-01',
    targetDate: '2026-08-31',
    owner: 'Engineering',
    createdAt: '2026-01-08',
    updatedAt: '2026-01-08',
  },
]

const defaultEpics = [
  {
    id: 1,
    initiativeId: 1,
    name: 'Help Center Redesign',
    description: 'Modern knowledge base with improved search',
    status: STATUS.IN_PROGRESS,
    startDate: '2026-01-15',
    targetDate: '2026-03-15',
    owner: 'UX Team',
    businessValue: 8,
    timeCriticality: 7,
    riskReduction: 5,
    effort: 5,
    wsjfScore: 4.0,
    createdAt: '2026-01-10',
    updatedAt: '2026-01-20',
  },
  {
    id: 2,
    initiativeId: 1,
    name: 'Chatbot Integration',
    description: 'AI-powered support chatbot',
    status: STATUS.PLANNED,
    startDate: '2026-02-01',
    targetDate: '2026-04-30',
    owner: 'AI Team',
    businessValue: 9,
    timeCriticality: 6,
    riskReduction: 4,
    effort: 8,
    wsjfScore: 2.375,
    createdAt: '2026-01-12',
    updatedAt: '2026-01-12',
  },
  {
    id: 3,
    initiativeId: 2,
    name: 'Recommendation System',
    description: 'Product recommendations based on behavior',
    status: STATUS.PLANNED,
    startDate: '2026-04-01',
    targetDate: '2026-06-30',
    owner: 'Data Science',
    businessValue: 9,
    timeCriticality: 5,
    riskReduction: 3,
    effort: 7,
    wsjfScore: 2.43,
    createdAt: '2026-01-15',
    updatedAt: '2026-01-15',
  },
]

const defaultFeatures = [
  {
    id: 1,
    epicId: 1,
    name: 'Search improvements',
    description: 'Enhanced search with filters and suggestions',
    status: STATUS.DONE,
    startDate: '2026-01-15',
    targetDate: '2026-02-01',
    completedDate: '2026-01-28', // Completed on time
    owner: 'Dev Team A',
    businessValue: 7,
    timeCriticality: 8,
    riskReduction: 3,
    effort: 3,
    wsjfScore: 6.0,
    blockedBy: [],
    createdAt: '2026-01-10',
    updatedAt: '2026-02-01',
  },
  {
    id: 2,
    epicId: 1,
    name: 'Article rating system',
    description: 'Allow users to rate help articles',
    status: STATUS.IN_PROGRESS,
    startDate: '2026-02-01',
    targetDate: '2026-02-15',
    owner: 'Dev Team A',
    businessValue: 5,
    timeCriticality: 4,
    riskReduction: 2,
    effort: 2,
    wsjfScore: 5.5,
    blockedBy: [1],
    createdAt: '2026-01-15',
    updatedAt: '2026-02-05',
  },
  {
    id: 3,
    epicId: 1,
    name: 'Mobile responsive design',
    description: 'Optimize help center for mobile devices',
    status: STATUS.PLANNED,
    startDate: '2026-02-15',
    targetDate: '2026-03-15',
    owner: 'Dev Team B',
    businessValue: 6,
    timeCriticality: 5,
    riskReduction: 2,
    effort: 4,
    wsjfScore: 3.25,
    blockedBy: [],
    createdAt: '2026-01-18',
    updatedAt: '2026-01-18',
  },
  {
    id: 4,
    epicId: 2,
    name: 'Bot conversation flow',
    description: 'Design and implement conversation trees',
    status: STATUS.PLANNED,
    startDate: '2026-02-01',
    targetDate: '2026-03-01',
    owner: 'AI Team',
    businessValue: 8,
    timeCriticality: 6,
    riskReduction: 3,
    effort: 5,
    wsjfScore: 3.4,
    blockedBy: [],
    createdAt: '2026-01-20',
    updatedAt: '2026-01-20',
  },
  {
    id: 5,
    epicId: 2,
    name: 'Live agent handoff',
    description: 'Seamless transfer from bot to human agent',
    status: STATUS.PLANNED,
    startDate: '2026-03-01',
    targetDate: '2026-04-15',
    owner: 'AI Team',
    businessValue: 7,
    timeCriticality: 5,
    riskReduction: 4,
    effort: 6,
    wsjfScore: 2.67,
    blockedBy: [4],
    createdAt: '2026-01-22',
    updatedAt: '2026-01-22',
  },
]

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

// Default notes (attached to epics)
const defaultNotes = [
  {
    id: 301,
    epicId: 1,
    title: 'Kickoff recap',
    detail: 'Stakeholders aligned on scope, metrics, and launch readiness.',
    category: 'Announcement',
    createdAt: 'Jan 15, 2026',
  },
  {
    id: 302,
    epicId: 1,
    title: 'Risk log updated',
    detail: 'Dependency on vendor API moved to tracking with weekly check-ins.',
    category: 'Note',
    createdAt: 'Jan 18, 2026',
  },
]

// Default suggestions (attached to epics)
const defaultSuggestions = [
  {
    id: 401,
    epicId: 1,
    title: 'Add keyboard shortcuts',
    detail: 'Power users would benefit from keyboard navigation for common actions.',
    category: 'Enhancement',
    likeCount: 5,
    liked: false,
    createdAt: 'Jan 20, 2026',
  },
  {
    id: 402,
    epicId: 1,
    title: 'Dark mode support',
    detail: 'Many users prefer dark mode for reduced eye strain.',
    category: 'Feature',
    likeCount: 12,
    liked: true,
    createdAt: 'Jan 22, 2026',
  },
]

const usePortfolioStore = create(
  persist(
    (set, get) => ({
      // State
      themes: defaultThemes,
      initiatives: defaultInitiatives,
      epics: defaultEpics,
      features: defaultFeatures,
      activity: [],
      notes: defaultNotes,
      suggestions: defaultSuggestions,

      // ============ THEME ACTIONS ============
      addTheme: (theme) => set((state) => {
        const now = new Date().toISOString().split('T')[0]
        const newTheme = {
          id: Date.now(),
          status: STATUS.PLANNED,
          color: '#6366f1',
          createdAt: now,
          updatedAt: now,
          ...theme,
        }
        return {
          themes: [newTheme, ...state.themes],
          activity: [{
            id: Date.now(),
            text: `Theme "${newTheme.name}" created.`,
            date: 'Just now',
            entityType: 'theme',
            entityId: newTheme.id,
          }, ...state.activity].slice(0, 20),
        }
      }),

      updateTheme: (id, updates) => set((state) => ({
        themes: state.themes.map((t) =>
          t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : t
        ),
      })),

      deleteTheme: (id) => set((state) => {
        const theme = state.themes.find((t) => t.id === id)
        // Get all initiatives under this theme
        const initiativeIds = state.initiatives.filter((i) => i.themeId === id).map((i) => i.id)
        // Get all epics under those initiatives
        const epicIds = state.epics.filter((e) => initiativeIds.includes(e.initiativeId)).map((e) => e.id)
        
        return {
          themes: state.themes.filter((t) => t.id !== id),
          initiatives: state.initiatives.filter((i) => i.themeId !== id),
          epics: state.epics.filter((e) => !initiativeIds.includes(e.initiativeId)),
          features: state.features.filter((f) => !epicIds.includes(f.epicId)),
          activity: [{
            id: Date.now(),
            text: `Theme "${theme?.name}" was deleted.`,
            date: 'Just now',
            entityType: 'theme',
          }, ...state.activity].slice(0, 20),
        }
      }),

      // ============ INITIATIVE ACTIONS ============
      addInitiative: (initiative) => set((state) => {
        const now = new Date().toISOString().split('T')[0]
        const newInitiative = {
          id: Date.now(),
          status: STATUS.PLANNED,
          createdAt: now,
          updatedAt: now,
          ...initiative,
        }
        return {
          initiatives: [newInitiative, ...state.initiatives],
          activity: [{
            id: Date.now(),
            text: `Initiative "${newInitiative.name}" created.`,
            date: 'Just now',
            entityType: 'initiative',
            entityId: newInitiative.id,
          }, ...state.activity].slice(0, 20),
        }
      }),

      updateInitiative: (id, updates) => set((state) => ({
        initiatives: state.initiatives.map((i) =>
          i.id === id ? { ...i, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : i
        ),
      })),

      deleteInitiative: (id) => set((state) => {
        const initiative = state.initiatives.find((i) => i.id === id)
        const epicIds = state.epics.filter((e) => e.initiativeId === id).map((e) => e.id)
        
        return {
          initiatives: state.initiatives.filter((i) => i.id !== id),
          epics: state.epics.filter((e) => e.initiativeId !== id),
          features: state.features.filter((f) => !epicIds.includes(f.epicId)),
          activity: [{
            id: Date.now(),
            text: `Initiative "${initiative?.name}" was deleted.`,
            date: 'Just now',
            entityType: 'initiative',
          }, ...state.activity].slice(0, 20),
        }
      }),

      moveInitiative: (initiativeId, newThemeId) => set((state) => ({
        initiatives: state.initiatives.map((i) =>
          i.id === initiativeId ? { ...i, themeId: newThemeId, updatedAt: new Date().toISOString().split('T')[0] } : i
        ),
      })),

      // ============ EPIC ACTIONS ============
      addEpic: (epic) => set((state) => {
        const now = new Date().toISOString().split('T')[0]
        const wsjfScore = calculateWSJF(epic)
        const newEpic = {
          id: Date.now(),
          status: STATUS.PLANNED,
          businessValue: 5,
          timeCriticality: 5,
          riskReduction: 5,
          effort: 5,
          createdAt: now,
          updatedAt: now,
          ...epic,
          wsjfScore,
        }
        return {
          epics: [newEpic, ...state.epics],
          activity: [{
            id: Date.now(),
            text: `Epic "${newEpic.name}" created.`,
            date: 'Just now',
            entityType: 'epic',
            entityId: newEpic.id,
          }, ...state.activity].slice(0, 20),
        }
      }),

      updateEpic: (id, updates) => set((state) => ({
        epics: state.epics.map((e) => {
          if (e.id !== id) return e
          const updated = { ...e, ...updates, updatedAt: new Date().toISOString().split('T')[0] }
          // Recalculate WSJF if any relevant field changed
          if (updates.businessValue !== undefined || updates.timeCriticality !== undefined || 
              updates.riskReduction !== undefined || updates.effort !== undefined) {
            updated.wsjfScore = calculateWSJF(updated)
          }
          return updated
        }),
      })),

      deleteEpic: (id) => set((state) => {
        const epic = state.epics.find((e) => e.id === id)
        return {
          epics: state.epics.filter((e) => e.id !== id),
          features: state.features.filter((f) => f.epicId !== id),
          activity: [{
            id: Date.now(),
            text: `Epic "${epic?.name}" was deleted.`,
            date: 'Just now',
            entityType: 'epic',
          }, ...state.activity].slice(0, 20),
        }
      }),

      moveEpic: (epicId, newInitiativeId) => set((state) => ({
        epics: state.epics.map((e) =>
          e.id === epicId ? { ...e, initiativeId: newInitiativeId, updatedAt: new Date().toISOString().split('T')[0] } : e
        ),
      })),

      // ============ FEATURE ACTIONS ============
      addFeature: (feature) => set((state) => {
        const now = new Date().toISOString().split('T')[0]
        const wsjfScore = calculateWSJF(feature)
        const newFeature = {
          id: Date.now(),
          status: STATUS.PLANNED,
          businessValue: 5,
          timeCriticality: 5,
          riskReduction: 5,
          effort: 3,
          blockedBy: [],
          createdAt: now,
          updatedAt: now,
          ...feature,
          wsjfScore,
        }
        return {
          features: [newFeature, ...state.features],
          activity: [{
            id: Date.now(),
            text: `Feature "${newFeature.name}" created.`,
            date: 'Just now',
            entityType: 'feature',
            entityId: newFeature.id,
          }, ...state.activity].slice(0, 20),
        }
      }),

      updateFeature: (id, updates) => set((state) => ({
        features: state.features.map((f) => {
          if (f.id !== id) return f
          const updated = { ...f, ...updates, updatedAt: new Date().toISOString().split('T')[0] }
          // Recalculate WSJF if any relevant field changed
          if (updates.businessValue !== undefined || updates.timeCriticality !== undefined || 
              updates.riskReduction !== undefined || updates.effort !== undefined) {
            updated.wsjfScore = calculateWSJF(updated)
          }
          // Track completion date when marked Done
          if (updates.status === 'Done' && f.status !== 'Done') {
            updated.completedDate = new Date().toISOString().split('T')[0]
          } else if (updates.status && updates.status !== 'Done' && f.status === 'Done') {
            // Clear completedDate if moving away from Done
            updated.completedDate = null
          }
          return updated
        }),
      })),

      deleteFeature: (id) => set((state) => {
        const feature = state.features.find((f) => f.id === id)
        // Also remove this feature from any blockedBy arrays
        return {
          features: state.features
            .filter((f) => f.id !== id)
            .map((f) => ({
              ...f,
              blockedBy: f.blockedBy.filter((bId) => bId !== id),
            })),
          activity: [{
            id: Date.now(),
            text: `Feature "${feature?.name}" was deleted.`,
            date: 'Just now',
            entityType: 'feature',
          }, ...state.activity].slice(0, 20),
        }
      }),

      moveFeature: (featureId, newEpicId) => set((state) => ({
        features: state.features.map((f) =>
          f.id === featureId ? { ...f, epicId: newEpicId, updatedAt: new Date().toISOString().split('T')[0] } : f
        ),
      })),

      setFeatureStatus: (id, status) => set((state) => {
        const feature = state.features.find((f) => f.id === id)
        const today = new Date().toISOString().split('T')[0]
        return {
          features: state.features.map((f) => {
            if (f.id !== id) return f
            const updated = { ...f, status, updatedAt: today }
            // Track completion date when marked Done
            if (status === 'Done' && f.status !== 'Done') {
              updated.completedDate = today
            } else if (status !== 'Done' && f.status === 'Done') {
              // Clear completedDate if moving away from Done
              updated.completedDate = null
            }
            return updated
          }),
          activity: [{
            id: Date.now(),
            text: `Feature "${feature?.name}" marked ${status}.`,
            date: 'Just now',
            entityType: 'feature',
            entityId: id,
          }, ...state.activity].slice(0, 20),
        }
      }),

      // ============ DEPENDENCY ACTIONS ============
      addDependency: (featureId, blockedById) => set((state) => {
        // Prevent circular dependencies
        const blocker = state.features.find((f) => f.id === blockedById)
        if (blocker?.blockedBy.includes(featureId)) {
          console.warn('Circular dependency prevented')
          return state
        }
        return {
          features: state.features.map((f) =>
            f.id === featureId && !f.blockedBy.includes(blockedById)
              ? { ...f, blockedBy: [...f.blockedBy, blockedById] }
              : f
          ),
        }
      }),

      removeDependency: (featureId, blockedById) => set((state) => ({
        features: state.features.map((f) =>
          f.id === featureId
            ? { ...f, blockedBy: f.blockedBy.filter((id) => id !== blockedById) }
            : f
        ),
      })),

      // ============ NOTE ACTIONS ============
      addNote: (note) => set((state) => {
        const newNote = {
          id: Date.now(),
          createdAt: 'Just now',
          ...note,
        }
        return {
          notes: [newNote, ...state.notes],
          activity: [{
            id: Date.now() + 1,
            text: `New ${note.category?.toLowerCase() || 'note'} posted: "${note.title}".`,
            date: 'Just now',
            entityType: 'note',
            entityId: newNote.id,
            epicId: note.epicId,
          }, ...state.activity].slice(0, 20),
        }
      }),

      updateNote: (id, updates) => set((state) => ({
        notes: state.notes.map((n) =>
          n.id === id ? { ...n, ...updates } : n
        ),
      })),

      deleteNote: (id) => set((state) => {
        const note = state.notes.find((n) => n.id === id)
        return {
          notes: state.notes.filter((n) => n.id !== id),
          activity: [{
            id: Date.now(),
            text: `Note "${note?.title}" was deleted.`,
            date: 'Just now',
            entityType: 'note',
          }, ...state.activity].slice(0, 20),
        }
      }),

      // ============ SUGGESTION ACTIONS ============
      addSuggestion: (suggestion) => set((state) => {
        const newSuggestion = {
          id: Date.now(),
          likeCount: 0,
          liked: false,
          createdAt: 'Just now',
          ...suggestion,
        }
        return {
          suggestions: [newSuggestion, ...state.suggestions],
          activity: [{
            id: Date.now() + 1,
            text: `New suggestion submitted: "${suggestion.title}".`,
            date: 'Just now',
            entityType: 'suggestion',
            entityId: newSuggestion.id,
            epicId: suggestion.epicId,
          }, ...state.activity].slice(0, 20),
        }
      }),

      updateSuggestion: (id, updates) => set((state) => ({
        suggestions: state.suggestions.map((s) =>
          s.id === id ? { ...s, ...updates } : s
        ),
      })),

      deleteSuggestion: (id) => set((state) => {
        const suggestion = state.suggestions.find((s) => s.id === id)
        return {
          suggestions: state.suggestions.filter((s) => s.id !== id),
          activity: [{
            id: Date.now(),
            text: `Suggestion "${suggestion?.title}" was deleted.`,
            date: 'Just now',
            entityType: 'suggestion',
          }, ...state.activity].slice(0, 20),
        }
      }),

      toggleSuggestionLike: (id) => set((state) => ({
        suggestions: state.suggestions.map((s) => {
          if (s.id !== id) return s
          const nextLiked = !s.liked
          const nextCount = Math.max(0, s.likeCount + (nextLiked ? 1 : -1))
          return { ...s, liked: nextLiked, likeCount: nextCount }
        }),
      })),

      // ============ COMPUTED VALUES ============
      
      // Get all initiatives for a theme
      getInitiativesByTheme: (themeId) => {
        return get().initiatives.filter((i) => i.themeId === themeId)
      },

      // Get all epics for an initiative
      getEpicsByInitiative: (initiativeId) => {
        return get().epics.filter((e) => e.initiativeId === initiativeId)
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

      // Get initiative by ID
      getInitiativeById: (id) => {
        return get().initiatives.find((i) => i.id === id)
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

      // Calculate initiative progress (average of epics)
      getInitiativeProgress: (initiativeId) => {
        const epics = get().epics.filter((e) => e.initiativeId === initiativeId)
        if (!epics.length) {
          const initiative = get().initiatives.find((i) => i.id === initiativeId)
          return Math.round((STATUS_WEIGHTS[initiative?.status] ?? 0) * 100)
        }
        const sum = epics.reduce((acc, e) => acc + get().getEpicProgress(e.id), 0)
        return Math.round(sum / epics.length)
      },

      // Calculate theme progress (average of initiatives)
      getThemeProgress: (themeId) => {
        const initiatives = get().initiatives.filter((i) => i.themeId === themeId)
        if (!initiatives.length) {
          const theme = get().themes.find((t) => t.id === themeId)
          return Math.round((STATUS_WEIGHTS[theme?.status] ?? 0) * 100)
        }
        const sum = initiatives.reduce((acc, i) => acc + get().getInitiativeProgress(i.id), 0)
        return Math.round(sum / initiatives.length)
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
          case 'initiative':
            progress = get().getInitiativeProgress(entityId)
            const initiative = get().initiatives.find((i) => i.id === entityId)
            targetDate = initiative?.targetDate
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
        const initiatives = get().initiatives
        const epics = get().epics
        const features = get().features

        return themes.map((theme) => ({
          ...theme,
          type: 'theme',
          progress: get().getThemeProgress(theme.id),
          children: initiatives
            .filter((i) => i.themeId === theme.id)
            .map((initiative) => ({
              ...initiative,
              type: 'initiative',
              progress: get().getInitiativeProgress(initiative.id),
              children: epics
                .filter((e) => e.initiativeId === initiative.id)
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
            })),
        }))
      },
    }),
    {
      name: 'pp_portfolio',
      version: 2, // Bump version to trigger migration
      migrate: (persistedState, version) => {
        if (version < 2) {
          // Migrate: Add completedDate to Done features
          const today = new Date().toISOString().split('T')[0]
          persistedState.features = persistedState.features.map(f => {
            if (f.status === 'Done' && !f.completedDate) {
              return { ...f, completedDate: f.updatedAt || today }
            }
            return f
          })
        }
        return persistedState
      },
    }
  )
)

export { STATUS, calculateWSJF }
export default usePortfolioStore
