import React, { useMemo, useState } from 'react'
import './ProjectsOverview.css'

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

const healthClass = (value) => value.replace(/\s+/g, '-').toLowerCase()

function ProjectsOverview({ onSelectProject }) {
  const projectsStorageKey = useMemo(() => 'pp_projects', [])
  const [projects, setProjects] = useState(() => {
    try {
      const stored = localStorage.getItem(projectsStorageKey)
      const parsed = stored ? JSON.parse(stored) : defaultProjects
      return Array.isArray(parsed) ? parsed : defaultProjects
    } catch (error) {
      return defaultProjects
    }
  })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [openMenuId, setOpenMenuId] = useState(null)
  const [editingProjectId, setEditingProjectId] = useState(null)
  const [formValues, setFormValues] = useState({
    name: '',
    description: '',
    health: 'Healthy',
    status: 'Planned',
  })

  const updateField = (field) => (event) => {
    setFormValues((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const openModal = () => {
    setEditingProjectId(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingProjectId(null)
    setFormValues({
      name: '',
      description: '',
      health: 'Healthy',
      status: 'Planned',
    })
  }

  const handleCreateProject = (event) => {
    event.preventDefault()
    const name = formValues.name.trim()
    if (!name) return
    const description = formValues.description.trim()
    const status = formValues.status
    const health = formValues.health
    const progress =
      status === 'Completed' ? 100 : status === 'In Progress' ? 38 : 0

    const nextProjects = editingProjectId
      ? projects.map((project) =>
          project.id === editingProjectId
            ? {
                ...project,
                name,
                description,
                status,
                health,
                progress,
              }
            : project
        )
      : [
          {
            id: Date.now(),
            name,
            description,
            owner: 'Product Team',
            status,
            health,
            progress,
          },
          ...projects,
        ]
    setProjects(nextProjects)
    localStorage.setItem(projectsStorageKey, JSON.stringify(nextProjects))
    closeModal()
  }

  const handleOpenMenu = (event, projectId) => {
    event.stopPropagation()
    setOpenMenuId((prev) => (prev === projectId ? null : projectId))
  }

  const handleMenuAction = (event, action, project) => {
    event.stopPropagation()
    setOpenMenuId(null)
    if (action === 'open') {
      onSelectProject?.(project.id)
      return
    }
    if (action === 'edit') {
      setEditingProjectId(project.id)
      setFormValues({
        name: project.name || '',
        description: project.description || '',
        health: project.health || 'Healthy',
        status: project.status || 'Planned',
      })
      setIsModalOpen(true)
      return
    }
    if (action === 'archive') {
      const nextProjects = projects.map((item) =>
        item.id === project.id ? { ...item, status: 'Archived' } : item
      )
      setProjects(nextProjects)
      localStorage.setItem(projectsStorageKey, JSON.stringify(nextProjects))
      return
    }
    if (action === 'delete') {
      const nextProjects = projects.filter((item) => item.id !== project.id)
      setProjects(nextProjects)
      localStorage.setItem(projectsStorageKey, JSON.stringify(nextProjects))
    }
  }

  const normalizeProject = (project) => {
    const status = project.status || 'Planned'
    const progress =
      typeof project.progress === 'number'
        ? project.progress
        : status === 'Completed'
        ? 100
        : status === 'In Progress'
        ? 38
        : 0
    const health =
      project.health ||
      (status === 'Completed'
        ? 'Healthy'
        : status === 'In Progress'
        ? 'At Risk'
        : 'Delayed')
    return {
      description: project.description || 'No description added yet.',
      ...project,
      status,
      progress,
      health,
    }
  }

  const normalizedProjects = projects.map(normalizeProject)

  return (
    <div
      className="projects-overview"
      onClick={() => setOpenMenuId(null)}
    >
      <header className="projects-header">
        <div>
          <h1>Projects</h1>
          <p>Manage and track all your projects</p>
        </div>
        <button type="button" className="projects-new" onClick={openModal}>
          + New Project
        </button>
      </header>

      <section>
        <h2>Active Projects</h2>
        <div className="projects-grid">
          {normalizedProjects.map((project) => (
            <button
              key={project.id}
              type="button"
              className="project-card"
              onClick={() => onSelectProject?.(project.id)}
            >
              <div className="project-card-header">
                <h3>{project.name}</h3>
                <div
                  className="project-menu"
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    className="project-menu-button"
                    onClick={(event) => handleOpenMenu(event, project.id)}
                  >
                    ⋮
                  </button>
                  {openMenuId === project.id ? (
                    <div className="project-menu-dropdown">
                      <button
                        type="button"
                        onClick={(event) =>
                          handleMenuAction(event, 'open', project)
                        }
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={(event) =>
                          handleMenuAction(event, 'edit', project)
                        }
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={(event) =>
                          handleMenuAction(event, 'archive', project)
                        }
                      >
                        Archive
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={(event) =>
                          handleMenuAction(event, 'delete', project)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
              <p className="project-desc">{project.description}</p>
              <div className="project-footer">
                <span className={`project-health ${healthClass(project.health)}`}>
                  {project.health}
                </span>
                <span className="project-progress">{project.progress}% complete</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {isModalOpen ? (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>{editingProjectId ? 'Edit Project' : 'Create New Project'}</h3>
            <form className="modal-form" onSubmit={handleCreateProject}>
              <label>
                Project Name *
                <input
                  type="text"
                  placeholder="Enter project name"
                  value={formValues.name}
                  onChange={updateField('name')}
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  placeholder="Add a short description"
                  value={formValues.description}
                  onChange={updateField('description')}
                  rows={4}
                />
              </label>
              <label>
                Health Status
                <select value={formValues.health} onChange={updateField('health')}>
                  <option value="Healthy">Healthy</option>
                  <option value="At Risk">At Risk</option>
                  <option value="Delayed">Delayed</option>
                </select>
              </label>
              <label>
                Project Status
                <select value={formValues.status} onChange={updateField('status')}>
                  <option value="Planned">Planned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </label>
              <div className="modal-actions">
                <button type="submit" className="modal-primary">
                  Create Project
                </button>
                <button
                  type="button"
                  className="modal-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default ProjectsOverview
