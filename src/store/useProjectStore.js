import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const defaultProjects = [
  {
    id: 1,
    name: 'Project Pulse',
    description:
      'A comprehensive project visibility dashboard to track milestones, deliverables, and team activities.',
    owner: 'Product Team',
    status: 'In Progress',
    progress: 38,
    health: 'At Risk',
  },
  {
    id: 2,
    name: 'E-Commerce Platform',
    description:
      'Modern commerce solution with advanced search, recommendations, and checkout flow.',
    owner: 'Digital Team',
    status: 'In Progress',
    progress: 38,
    health: 'Healthy',
  },
  {
    id: 3,
    name: 'Mobile App Redesign',
    description:
      'Complete redesign of our mobile application with improved UX and performance.',
    owner: 'Experience Team',
    status: 'Planned',
    progress: 38,
    health: 'Delayed',
  },
]

const useProjectStore = create(
  persist(
    (set, get) => ({
      projects: defaultProjects,

      addProject: (project) => set((state) => ({
        projects: [
          {
            id: Date.now(),
            owner: 'Product Team',
            ...project,
          },
          ...state.projects,
        ],
      })),

      updateProject: (id, updates) => set((state) => ({
        projects: state.projects.map((project) =>
          project.id === id ? { ...project, ...updates } : project
        ),
      })),

      deleteProject: (id) => set((state) => ({
        projects: state.projects.filter((project) => project.id !== id),
      })),

      archiveProject: (id) => set((state) => ({
        projects: state.projects.map((project) =>
          project.id === id ? { ...project, status: 'Archived' } : project
        ),
      })),

      getProjectById: (id) => {
        return get().projects.find((project) => project.id === id)
      },
    }),
    {
      name: 'pp_projects',
    }
  )
)

export default useProjectStore
