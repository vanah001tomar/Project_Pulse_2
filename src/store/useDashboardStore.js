import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const defaultMilestones = [
  {
    id: 1,
    title: 'Discovery & Planning',
    status: 'Completed',
    dueDate: 'Jan 10, 2026',
    description: 'Finalize scope, personas, and success metrics.',
  },
  {
    id: 2,
    title: 'Core Dashboard Build',
    status: 'In Progress',
    dueDate: 'Feb 02, 2026',
    description: 'Deliver initial progress, milestone, and activity views.',
  },
  {
    id: 3,
    title: 'Suggestions & Insights',
    status: 'Planned',
    dueDate: 'Feb 18, 2026',
    description: 'Enable feature ideas, sorting, and highlights.',
  },
]

const defaultDeliverables = [
  {
    id: 101,
    milestoneId: 2,
    title: 'Project health summary card',
    status: 'done',
  },
  {
    id: 102,
    milestoneId: 2,
    title: 'Milestone status timeline',
    status: 'in-progress',
  },
  {
    id: 103,
    milestoneId: 2,
    title: 'Deliverables checklist',
    status: 'not-started',
  },
  {
    id: 104,
    milestoneId: 3,
    title: 'Feature suggestion intake form',
    status: 'not-started',
  },
]

const defaultActivity = [
  {
    id: 201,
    text: 'Milestone "Discovery & Planning" marked Completed.',
    date: 'Yesterday',
  },
  {
    id: 202,
    text: 'Deliverable "Project health summary card" completed.',
    date: '2 days ago',
  },
  {
    id: 203,
    text: 'New milestone "Suggestions & Insights" planned.',
    date: 'Jan 12, 2026',
  },
]

const defaultNotes = [
  {
    id: 301,
    title: 'Kickoff recap',
    detail: 'Stakeholders aligned on scope, metrics, and launch readiness.',
    category: 'Announcement',
    createdAt: 'Jan 15, 2026',
  },
  {
    id: 302,
    title: 'Risk log updated',
    detail: 'Dependency on vendor API moved to tracking with weekly check-ins.',
    category: 'Note',
    createdAt: 'Jan 18, 2026',
  },
]

const useDashboardStore = create(
  persist(
    (set, get) => ({
      // State
      milestones: defaultMilestones,
      deliverables: defaultDeliverables,
      activity: defaultActivity,
      notes: defaultNotes,
      suggestions: [],

      // Milestone actions
      addMilestone: (milestone) => set((state) => ({
        milestones: [
          {
            id: Date.now(),
            ...milestone,
          },
          ...state.milestones,
        ],
      })),

      updateMilestone: (id, updates) => set((state) => ({
        milestones: state.milestones.map((m) =>
          m.id === id ? { ...m, ...updates } : m
        ),
      })),

      deleteMilestone: (id) => set((state) => {
        const milestone = state.milestones.find((m) => m.id === id)
        return {
          milestones: state.milestones.filter((m) => m.id !== id),
          // Also delete associated deliverables
          deliverables: state.deliverables.filter((d) => d.milestoneId !== id),
          activity: [
            {
              id: Date.now(),
              text: `Milestone "${milestone?.title}" was deleted.`,
              date: 'Just now',
            },
            ...state.activity,
          ].slice(0, 6),
        }
      }),

      // Deliverable actions
      addDeliverable: (deliverable) => set((state) => ({
        deliverables: [
          {
            id: Date.now(),
            status: 'not-started',
            ...deliverable,
          },
          ...state.deliverables,
        ],
      })),

      toggleDeliverable: (id) => set((state) => {
        const deliverable = state.deliverables.find((d) => d.id === id)
        const newStatus = deliverable?.status === 'done' ? 'not-started' : 'done'
        const statusLabel = newStatus.replace('-', ' ')
        
        return {
          deliverables: state.deliverables.map((d) =>
            d.id === id ? { ...d, status: newStatus } : d
          ),
          activity: [
            {
              id: Date.now(),
              text: `Deliverable "${deliverable?.title}" marked ${statusLabel}.`,
              date: 'Just now',
            },
            ...state.activity,
          ].slice(0, 6),
        }
      }),

      setDeliverableStatus: (id, status) => set((state) => ({
        deliverables: state.deliverables.map((d) =>
          d.id === id ? { ...d, status } : d
        ),
      })),

      updateDeliverable: (id, updates) => set((state) => ({
        deliverables: state.deliverables.map((d) =>
          d.id === id ? { ...d, ...updates } : d
        ),
      })),

      deleteDeliverable: (id) => set((state) => {
        const deliverable = state.deliverables.find((d) => d.id === id)
        return {
          deliverables: state.deliverables.filter((d) => d.id !== id),
          activity: [
            {
              id: Date.now(),
              text: `Deliverable "${deliverable?.title}" was deleted.`,
              date: 'Just now',
            },
            ...state.activity,
          ].slice(0, 6),
        }
      }),

      // Activity actions
      addActivity: (text) => set((state) => ({
        activity: [
          {
            id: Date.now(),
            text,
            date: 'Just now',
          },
          ...state.activity,
        ].slice(0, 6),
      })),

      // Notes actions
      addNote: (note) => set((state) => ({
        notes: [
          {
            id: Date.now(),
            createdAt: 'Just now',
            ...note,
          },
          ...state.notes,
        ],
        activity: [
          {
            id: Date.now() + 1,
            text: `New ${note.category?.toLowerCase() || 'note'} posted: "${note.title}".`,
            date: 'Just now',
          },
          ...state.activity,
        ].slice(0, 6),
      })),

      // Suggestions actions
      addSuggestion: (suggestion) => set((state) => ({
        suggestions: [
          {
            id: Date.now(),
            likeCount: 0,
            liked: false,
            createdAt: 'Just now',
            ...suggestion,
          },
          ...state.suggestions,
        ],
        activity: [
          {
            id: Date.now() + 1,
            text: `New suggestion submitted: "${suggestion.title}".`,
            date: 'Just now',
          },
          ...state.activity,
        ].slice(0, 6),
      })),

      toggleSuggestionLike: (id) => set((state) => ({
        suggestions: state.suggestions.map((s) => {
          if (s.id !== id) return s
          const nextLiked = !s.liked
          const nextCount = Math.max(0, s.likeCount + (nextLiked ? 1 : -1))
          return { ...s, liked: nextLiked, likeCount: nextCount }
        }),
      })),

      // Computed values (accessed via getState)
      getDeliverablesByMilestone: (milestoneId) => {
        return get().deliverables.filter((d) => d.milestoneId === milestoneId)
      },

      getMilestoneProgress: (milestoneId) => {
        const deliverables = get().deliverables.filter(
          (d) => d.milestoneId === milestoneId
        )
        if (!deliverables.length) return 0
        const weights = { 'not-started': 0, 'in-progress': 0.5, done: 1 }
        const sum = deliverables.reduce(
          (total, d) => total + (weights[d.status] ?? 0),
          0
        )
        return Math.round((sum / deliverables.length) * 100)
      },

      getOverallProgress: () => {
        const deliverables = get().deliverables
        if (!deliverables.length) return 0
        const weights = { 'not-started': 0, 'in-progress': 0.5, done: 1 }
        const sum = deliverables.reduce(
          (total, d) => total + (weights[d.status] ?? 0),
          0
        )
        return Math.round((sum / deliverables.length) * 100)
      },
    }),
    {
      name: 'pp_dashboard',
    }
  )
)

export default useDashboardStore
