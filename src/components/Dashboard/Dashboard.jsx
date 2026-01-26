import React, { useEffect, useMemo, useState } from 'react'
import './Dashboard.css'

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
    text: 'Milestone “Discovery & Planning” marked Completed.',
    date: 'Yesterday',
  },
  {
    id: 202,
    text: 'Deliverable “Project health summary card” completed.',
    date: '2 days ago',
  },
  {
    id: 203,
    text: 'New milestone “Suggestions & Insights” planned.',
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

function Dashboard({ currentUser, onLogout, theme, onThemeToggle }) {
  const deliverablesStorageKey = useMemo(() => 'pp_deliverables', [])
  const suggestionsStorageKey = useMemo(() => 'pp_suggestions', [])
  const activityStorageKey = useMemo(() => 'pp_activity', [])
  const projectsStorageKey = useMemo(() => 'pp_projects', [])
  const notesStorageKey = useMemo(() => 'pp_notes', [])
  const projectDates = useMemo(
    () => ({
      startDate: 'Jan 02, 2026',
      targetDate: 'Mar 15, 2026',
    }),
    []
  )

  const readStorage = (key, fallback) => {
    try {
      const stored = localStorage.getItem(key)
      const parsed = stored ? JSON.parse(stored) : fallback
      return Array.isArray(parsed) ? parsed : fallback
    } catch (error) {
      return fallback
    }
  }

  const normalizeDeliverables = (items) =>
    items.map((item) => {
      if (item.status) {
        return item
      }
      if (item.completed === true) {
        return { ...item, status: 'done' }
      }
      return { ...item, status: 'not-started' }
    })

  const normalizeSuggestions = (items) =>
    items.map((item) => ({
      ...item,
      likeCount: Number.isFinite(item.likeCount) ? item.likeCount : 0,
      liked: item.liked === true,
    }))

  const [projects, setProjects] = useState(() =>
    readStorage(projectsStorageKey, [
      {
        id: 1,
        name: 'Project Pulse v1',
        owner: 'Product Team',
        status: 'In Progress',
      },
    ])
  )
  const [selectedProjectId, setSelectedProjectId] = useState(() => {
    const initialProjects = readStorage(projectsStorageKey, [])
    return initialProjects[0]?.id || null
  })
  const [deliverables, setDeliverables] = useState(() =>
    normalizeDeliverables(readStorage(deliverablesStorageKey, defaultDeliverables))
  )
  const [suggestions, setSuggestions] = useState(() =>
    normalizeSuggestions(readStorage(suggestionsStorageKey, []))
  )
  const [activity, setActivity] = useState(() =>
    readStorage(activityStorageKey, defaultActivity)
  )
  const [milestones, setMilestones] = useState(() =>
    readStorage('pp_milestones', defaultMilestones)
  )
  const [notes, setNotes] = useState(() =>
    readStorage(notesStorageKey, defaultNotes)
  )
  const [projectForm, setProjectForm] = useState({
    name: '',
    owner: '',
    status: 'Planned',
  })
  const [suggestionForm, setSuggestionForm] = useState({
    title: '',
    detail: '',
  })
  const [noteForm, setNoteForm] = useState({
    title: '',
    detail: '',
    category: 'Note',
  })

  const statusWeights = {
    'not-started': 0,
    'in-progress': 0.5,
    done: 1,
  }
  const getProjectKey = (baseKey) =>
    selectedProjectId ? `${baseKey}_${selectedProjectId}` : baseKey
  const totalWeight = deliverables.reduce(
    (sum, item) => sum + (statusWeights[item.status] ?? 0),
    0
  )
  const progressPercent = deliverables.length
    ? Math.round((totalWeight / deliverables.length) * 100)
    : 0
  const completedCount = deliverables.filter((item) => item.status === 'done')
    .length
  const inProgressCount = deliverables.filter(
    (item) => item.status === 'in-progress'
  ).length
  const notStartedCount = deliverables.filter(
    (item) => item.status === 'not-started'
  ).length

  const deriveMilestoneStatus = (milestoneId, fallbackStatus) => {
    const scoped = deliverables.filter((item) => item.milestoneId === milestoneId)
    if (!scoped.length) return fallbackStatus
    const doneCount = scoped.filter((item) => item.status === 'done').length
    if (doneCount === scoped.length) return 'Completed'
    const hasStarted = scoped.some((item) => item.status !== 'not-started')
    return hasStarted ? 'In Progress' : 'Planned'
  }

  const derivedMilestones = useMemo(
    () =>
      milestones.map((milestone) => ({
        ...milestone,
        status: deriveMilestoneStatus(milestone.id, milestone.status),
      })),
    [milestones, deliverables]
  )

  const overdueMilestones = derivedMilestones.filter((milestone) => {
    if (milestone.status === 'Completed') return false
    const due = new Date(milestone.dueDate)
    return Number.isFinite(due.getTime()) && due < new Date()
  }).length
  const needsAttentionCount = overdueMilestones + notStartedCount

  const healthStatus = useMemo(() => {
    if (overdueMilestones > 0) return 'Delayed'
    if (progressPercent >= 80) return 'On Track'
    return 'At Risk'
  }, [progressPercent, overdueMilestones])

  const healthStatusClass = healthStatus.replace(/\s+/g, '-').toLowerCase()
  const healthReason = useMemo(() => {
    if (healthStatus === 'Delayed') {
      return `${overdueMilestones} milestone${
        overdueMilestones === 1 ? '' : 's'
      } overdue. Focus on the closest due date.`
    }
    if (healthStatus === 'On Track') {
      return `${completedCount} of ${deliverables.length} deliverables done with no overdue milestones.`
    }
    return `${notStartedCount} deliverable${
      notStartedCount === 1 ? '' : 's'
    } not started yet.`
  }, [
    healthStatus,
    overdueMilestones,
    completedCount,
    deliverables.length,
    notStartedCount,
  ])

  const cycleStatus = (status) => {
    if (status === 'not-started') return 'in-progress'
    if (status === 'in-progress') return 'done'
    return 'not-started'
  }

  const handleToggleDeliverable = (id) => {
    const nextDeliverables = deliverables.map((item) =>
      item.id === id ? { ...item, status: cycleStatus(item.status) } : item
    )
    setDeliverables(nextDeliverables)
    localStorage.setItem(
      getProjectKey(deliverablesStorageKey),
      JSON.stringify(nextDeliverables)
    )

    const changed = nextDeliverables.find((item) => item.id === id)
    const statusLabel = changed.status.replace('-', ' ')
    const activityEntry = {
      id: Date.now(),
      text: `Deliverable “${changed.title}” marked ${statusLabel}.`,
      date: 'Just now',
    }
    const nextActivity = [activityEntry, ...activity].slice(0, 6)
    setActivity(nextActivity)
    localStorage.setItem(getProjectKey(activityStorageKey), JSON.stringify(nextActivity))
  }

  const handleSuggestionChange = (field) => (event) => {
    setSuggestionForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleSuggestionSubmit = (event) => {
    event.preventDefault()
    const title = suggestionForm.title.trim()
    const detail = suggestionForm.detail.trim()

    if (!title || !detail) {
      return
    }

    const entry = {
      id: Date.now(),
      title,
      detail,
      createdAt: 'Just now',
      likeCount: 0,
      liked: false,
    }
    const nextSuggestions = [entry, ...suggestions]
    setSuggestions(nextSuggestions)
    localStorage.setItem(
      getProjectKey(suggestionsStorageKey),
      JSON.stringify(nextSuggestions)
    )

    const activityEntry = {
      id: Date.now() + 1,
      text: `New suggestion submitted: “${title}”.`,
      date: 'Just now',
    }
    const nextActivity = [activityEntry, ...activity].slice(0, 6)
    setActivity(nextActivity)
    localStorage.setItem(getProjectKey(activityStorageKey), JSON.stringify(nextActivity))

    setSuggestionForm({ title: '', detail: '' })
  }

  const handleToggleSuggestionLike = (id) => {
    const nextSuggestions = suggestions.map((suggestion) => {
      if (suggestion.id !== id) return suggestion
      const nextLiked = !suggestion.liked
      const nextCount = Math.max(
        0,
        suggestion.likeCount + (nextLiked ? 1 : -1)
      )
      return { ...suggestion, liked: nextLiked, likeCount: nextCount }
    })
    setSuggestions(nextSuggestions)
    localStorage.setItem(
      getProjectKey(suggestionsStorageKey),
      JSON.stringify(nextSuggestions)
    )
  }

  const handleProjectChange = (field) => (event) => {
    setProjectForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleProjectSubmit = (event) => {
    event.preventDefault()
    const name = projectForm.name.trim()
    const owner = projectForm.owner.trim()
    const status = projectForm.status

    if (!name || !owner) {
      return
    }

    const entry = {
      id: Date.now(),
      name,
      owner,
      status,
    }
    const nextProjects = [entry, ...projects]
    setProjects(nextProjects)
    localStorage.setItem(projectsStorageKey, JSON.stringify(nextProjects))
    setSelectedProjectId(entry.id)

    const activityEntry = {
      id: Date.now() + 2,
      text: `New project added: “${name}”.`,
      date: 'Just now',
    }
    const nextActivity = [activityEntry, ...activity].slice(0, 6)
    setActivity(nextActivity)
    localStorage.setItem(getProjectKey(activityStorageKey), JSON.stringify(nextActivity))

    setProjectForm({ name: '', owner: '', status: 'Planned' })
  }

  const handleNoteChange = (field) => (event) => {
    setNoteForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleNoteSubmit = (event) => {
    event.preventDefault()
    const title = noteForm.title.trim()
    const detail = noteForm.detail.trim()
    const category = noteForm.category

    if (!title || !detail) {
      return
    }

    const entry = {
      id: Date.now(),
      title,
      detail,
      category,
      createdAt: 'Just now',
    }
    const nextNotes = [entry, ...notes]
    setNotes(nextNotes)
    localStorage.setItem(getProjectKey(notesStorageKey), JSON.stringify(nextNotes))

    const activityEntry = {
      id: Date.now() + 3,
      text: `New ${category.toLowerCase()} posted: “${title}”.`,
      date: 'Just now',
    }
    const nextActivity = [activityEntry, ...activity].slice(0, 6)
    setActivity(nextActivity)
    localStorage.setItem(getProjectKey(activityStorageKey), JSON.stringify(nextActivity))

    setNoteForm({ title: '', detail: '', category: 'Note' })
  }

  const activeMilestones = derivedMilestones.filter(
    (milestone) => milestone.status !== 'Completed'
  ).length
  const getMilestoneProgress = (milestoneId) => {
    const scoped = deliverables.filter(
      (item) => item.milestoneId === milestoneId
    )
    if (!scoped.length) return 0
    const sum = scoped.reduce(
      (total, item) => total + (statusWeights[item.status] ?? 0),
      0
    )
    return Math.round((sum / scoped.length) * 100)
  }

  const nextAction = useMemo(() => {
    if (overdueMilestones > 0) {
      return {
        title: 'Resolve overdue milestones',
        detail:
          'Reprioritize tasks tied to the nearest due milestone and update owners.',
        badge: 'High priority',
      }
    }
    if (notStartedCount > 0) {
      return {
        title: 'Kick off the next deliverable',
        detail:
          'Start the highest-impact deliverable to maintain momentum this week.',
        badge: 'Recommended',
      }
    }
    if (inProgressCount > 0) {
      return {
        title: 'Unblock in-progress work',
        detail: 'Check dependencies and remove blockers to speed delivery.',
        badge: 'In progress',
      }
    }
    return {
      title: 'Plan the next milestone',
      detail:
        'Define scope, owners, and target dates to keep the project moving.',
      badge: 'Next up',
    }
  }, [overdueMilestones, notStartedCount, inProgressCount])

  const totalMilestones = derivedMilestones.length
  const milestoneCounts = {
    completed: derivedMilestones.filter((item) => item.status === 'Completed')
      .length,
    inProgress: derivedMilestones.filter((item) => item.status === 'In Progress')
      .length,
    planned: derivedMilestones.filter((item) => item.status === 'Planned').length,
  }
  const milestonePercents = {
    completed: totalMilestones
      ? Math.round((milestoneCounts.completed / totalMilestones) * 100)
      : 0,
    inProgress: totalMilestones
      ? Math.round((milestoneCounts.inProgress / totalMilestones) * 100)
      : 0,
    planned: totalMilestones
      ? Math.round((milestoneCounts.planned / totalMilestones) * 100)
      : 0,
  }

  const navItems = [
    { id: 'overview', label: 'Project Overview' },
    { id: 'insights', label: 'Pulse Insights' },
    { id: 'projects', label: 'Projects' },
    { id: 'milestones', label: 'Milestones' },
    { id: 'deliverables', label: 'Deliverables' },
    { id: 'suggestions', label: 'Feature Suggestions' },
    { id: 'notes', label: 'Notes & Announcements' },
    { id: 'activity', label: 'Activity Snapshot' },
  ]

  const [activeSection, setActiveSection] = useState('overview')

  const handleNavigate = (id) => {
    setActiveSection(id)
    const section = document.getElementById(id)
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id)
    }
  }, [projects, selectedProjectId])

  useEffect(() => {
    if (!selectedProjectId) return
    const nextDeliverables = normalizeDeliverables(
      readStorage(getProjectKey(deliverablesStorageKey), defaultDeliverables)
    )
    const nextSuggestions = readStorage(getProjectKey(suggestionsStorageKey), [])
    const nextNotes = readStorage(getProjectKey(notesStorageKey), defaultNotes)
    const nextMilestones = readStorage('pp_milestones', defaultMilestones)
    const nextActivity = readStorage(
      getProjectKey(activityStorageKey),
      defaultActivity
    )
    setDeliverables(nextDeliverables)
    setSuggestions(normalizeSuggestions(nextSuggestions))
    setNotes(nextNotes)
    setMilestones(nextMilestones)
    setActivity(nextActivity)
  }, [
    selectedProjectId,
    deliverablesStorageKey,
    suggestionsStorageKey,
    notesStorageKey,
    activityStorageKey,
  ])

  const activeProject = projects.find((project) => project.id === selectedProjectId)

  return (
    <div className="dashboard">
      <div className="dashboard-layout">
        <aside className="project-sidebar">
          <div className="project-sidebar-header">
            <p className="section-title">Projects</p>
            <p className="section-subtitle">
              Choose a project to see its pulse.
            </p>
          </div>
          <form className="project-form" onSubmit={handleProjectSubmit}>
            <input
              type="text"
              placeholder="Project name"
              value={projectForm.name}
              onChange={handleProjectChange('name')}
            />
            <input
              type="text"
              placeholder="Owner or team"
              value={projectForm.owner}
              onChange={handleProjectChange('owner')}
            />
            <select
              value={projectForm.status}
              onChange={handleProjectChange('status')}
            >
              <option value="Planned">Planned</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
            <button type="submit">Add project</button>
          </form>
          <div className="project-list">
            {projects.length === 0 ? (
              <p className="empty-state">No projects yet.</p>
            ) : (
              projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  className={`project-card ${
                    project.id === selectedProjectId ? 'active' : ''
                  }`}
                  onClick={() => setSelectedProjectId(project.id)}
                >
                  <div>
                    <p className="project-title">{project.name}</p>
                    <p className="project-meta">{project.owner}</p>
                  </div>
                  <span
                    className={`status-chip status-${project.status
                      .replace(/\s+/g, '-')
                      .toLowerCase()}`}
                  >
                    {project.status}
                  </span>
                </button>
              ))
            )}
          </div>
        </aside>

        <div className="dashboard-main">
          <div className="dashboard-header">
            <div>
              <p className="dashboard-kicker">Project Pulse</p>
              <h1 className="dashboard-title">
                Welcome back{currentUser?.name ? `, ${currentUser.name}` : ''}!
              </h1>
              <p className="dashboard-subtitle">
                {activeProject?.name
                  ? `Viewing: ${activeProject.name}`
                  : 'Track progress, prioritize milestones, and capture new ideas.'}
              </p>
              <span className="dashboard-role">
                Role: {currentUser?.role ? currentUser.role : 'Manager'}
              </span>
            </div>
            <div className="dashboard-actions">
              <button className="theme-toggle" onClick={onThemeToggle}>
                {theme === 'light' ? 'Dark mode' : 'Light mode'}
              </button>
              <button className="dashboard-logout" onClick={onLogout}>
                Log out
              </button>
            </div>
          </div>

          <nav className="dashboard-nav">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={`nav-pill ${activeSection === item.id ? 'active' : ''}`}
                onClick={() => handleNavigate(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <section className="dashboard-section" id="overview">
            <div className="section-header">
              <h2 className="section-title">Project Overview</h2>
              <p className="section-subtitle">
                Snapshot of health, progress, and urgency.
              </p>
            </div>
            <div className="overview-grid">
          <div className="overview-card">
            <span className="overview-label">Project health</span>
            <span className={`overview-value health health-${healthStatusClass}`}>
              {healthStatus}
            </span>
            <p className="overview-meta">
                  {healthReason}
            </p>
          </div>
          <div className="overview-card">
            <span className="overview-label">Overall progress</span>
            <span className="overview-value">{progressPercent}%</span>
            <div className="progress-bar">
              <span style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="overview-meta">
              {completedCount} done · {inProgressCount} in progress ·{' '}
              {notStartedCount} not started.
            </p>
          </div>
          <div className="overview-card">
            <span className="overview-label">Key dates</span>
            <span className="overview-value">{projectDates.startDate}</span>
            <p className="overview-meta">
              Target completion: {projectDates.targetDate}.
            </p>
          </div>
          <div className="overview-card">
            <span className="overview-label">Needs attention</span>
            <span className="overview-value">{needsAttentionCount}</span>
            <p className="overview-meta">
              {overdueMilestones} overdue milestones · {notStartedCount}{' '}
              deliverables not started.
            </p>
          </div>
        </div>
          </section>

          <section className="dashboard-section" id="next-action">
            <div className="section-header">
              <h2 className="section-title">Next Action</h2>
              <p className="section-subtitle">
                Clear, contextual guidance to move the project forward.
              </p>
            </div>
            <div className="panel next-action">
              <div>
                <p className="next-action-title">{nextAction.title}</p>
                <p className="next-action-detail">{nextAction.detail}</p>
              </div>
              <span className="next-action-badge">{nextAction.badge}</span>
            </div>
          </section>

          <section className="dashboard-section" id="insights">
            <div className="section-header">
              <h2 className="section-title">Pulse Insights</h2>
              <p className="section-subtitle">
                Visualize progress and milestone distribution at a glance.
              </p>
            </div>
            <div className="insights-grid">
          <div className="panel chart-card">
            <div className="chart-header">
              <div>
                <p className="chart-title">Completion Progress</p>
                <p className="chart-meta">
                  Deliverables completed vs total scope.
                </p>
              </div>
              <span className="chart-badge">{progressPercent}%</span>
            </div>
            <div
              className="pie-chart"
              style={{
                '--value': progressPercent,
                '--pie-color': '#22d3ee',
              }}
            >
              <div className="pie-center">
                <span>{progressPercent}%</span>
                <p>Complete</p>
              </div>
            </div>
          </div>

          <div className="panel chart-card">
            <div className="chart-header">
              <div>
                <p className="chart-title">Milestone Status</p>
                <p className="chart-meta">
                  Planned vs in-progress vs completed.
                </p>
              </div>
              <span className="chart-badge">{totalMilestones}</span>
            </div>
            <div
              className="pie-chart multi"
              style={{
                '--completed': milestonePercents.completed,
                '--in-progress': milestonePercents.inProgress,
                '--planned': milestonePercents.planned,
              }}
            >
              <div className="pie-center">
                <span>{milestoneCounts.inProgress}</span>
                <p>Active</p>
              </div>
            </div>
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-dot completed" />
                Completed ({milestonePercents.completed}%)
              </div>
              <div className="legend-item">
                <span className="legend-dot in-progress" />
                In Progress ({milestonePercents.inProgress}%)
              </div>
              <div className="legend-item">
                <span className="legend-dot planned" />
                Planned ({milestonePercents.planned}%)
              </div>
            </div>
          </div>
            </div>
          </section>

          <div className="dashboard-columns">
            <section className="dashboard-section" id="milestones">
              <h2 className="section-title">Milestones</h2>
              <div className="panel">
                <div className="milestone-list">
                  {derivedMilestones.map((milestone) => (
                    <div key={milestone.id} className="milestone-row">
                      <div>
                        <p className="milestone-title">{milestone.title}</p>
                        <p className="milestone-desc">{milestone.description}</p>
                        <div className="milestone-progress">
                          <span
                            style={{
                              width: `${getMilestoneProgress(milestone.id)}%`,
                            }}
                          />
                        </div>
                      </div>
                      <div className="milestone-meta">
                        <span
                          className={`status-chip status-${milestone.status
                            .replace(/\s+/g, '-')
                            .toLowerCase()}`}
                        >
                          {milestone.status}
                        </span>
                        <span className="milestone-date">{milestone.dueDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="milestone-divider" />
                <div className="timeline-header">
                  <p className="timeline-title">Milestone timeline view</p>
                  <p className="timeline-subtitle">
                    Track key due dates and completion at a glance.
                  </p>
                </div>
                <div className="milestone-timeline">
                  {derivedMilestones.map((milestone) => (
                    <div key={milestone.id} className="timeline-item">
                      <div
                        className={`timeline-dot status-${milestone.status
                          .replace(/\s+/g, '-')
                          .toLowerCase()}`}
                      />
                      <div className="timeline-card">
                        <p className="timeline-card-title">{milestone.title}</p>
                        <p className="timeline-card-date">{milestone.dueDate}</p>
                        <p className="timeline-card-progress">
                          {getMilestoneProgress(milestone.id)}% complete
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <div className="dashboard-stack">
              <section className="dashboard-section" id="deliverables">
                <h2 className="section-title">Deliverables</h2>
                <div className="panel">
                  {deliverables.map((item) => {
                  const milestone = derivedMilestones.find(
                      (entry) => entry.id === item.milestoneId
                    )
                    return (
                      <div key={item.id} className="deliverable-row">
                        <button
                          type="button"
                          className={`deliverable-status status-${item.status}`}
                          onClick={() => handleToggleDeliverable(item.id)}
                        >
                          {item.status.replace('-', ' ')}
                        </button>
                        <div>
                          <p className="deliverable-title">{item.title}</p>
                          <p className="deliverable-meta">
                            {milestone ? milestone.title : 'General'}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>

              <section className="dashboard-section" id="activity">
                <h2 className="section-title">Activity Snapshot</h2>
                <div className="panel">
                  <div className="activity-list">
                    {activity.map((item) => (
                      <div key={item.id} className="activity-row">
                        <p>{item.text}</p>
                        <span>{item.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div className="dashboard-columns">
            <section className="dashboard-section" id="suggestions">
              <h2 className="section-title">Feature Suggestions</h2>
              <div className="panel">
                <form className="suggestion-form" onSubmit={handleSuggestionSubmit}>
                  <input
                    type="text"
                    placeholder="Suggestion title"
                    value={suggestionForm.title}
                    onChange={handleSuggestionChange('title')}
                  />
                  <textarea
                    placeholder="Describe the idea and expected impact"
                    value={suggestionForm.detail}
                    onChange={handleSuggestionChange('detail')}
                    rows={3}
                  />
                  <button type="submit">Submit idea</button>
                </form>
                <div className="suggestion-list">
                  {suggestions.length === 0 ? (
                    <p className="empty-state">No suggestions yet.</p>
                  ) : (
                    suggestions.map((suggestion) => (
                      <div key={suggestion.id} className="suggestion-card">
                        <div>
                          <p className="suggestion-title">{suggestion.title}</p>
                          <p className="suggestion-detail">{suggestion.detail}</p>
                        </div>
                        <div className="suggestion-meta">
                          <button
                            type="button"
                            className={`suggestion-like ${
                              suggestion.liked ? 'liked' : ''
                            }`}
                            onClick={() => handleToggleSuggestionLike(suggestion.id)}
                          >
                            {suggestion.liked ? 'Liked' : 'Like'} ·{' '}
                            {suggestion.likeCount}
                          </button>
                          <span className="suggestion-date">
                            {suggestion.createdAt}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>

            <section className="dashboard-section" id="notes">
              <h2 className="section-title">Notes & Announcements</h2>
              <div className="panel">
                <form className="notes-form" onSubmit={handleNoteSubmit}>
                  <input
                    type="text"
                    placeholder="Update title"
                    value={noteForm.title}
                    onChange={handleNoteChange('title')}
                  />
                  <textarea
                    placeholder="Share a note or announcement"
                    value={noteForm.detail}
                    onChange={handleNoteChange('detail')}
                    rows={3}
                  />
                  <div className="notes-actions">
                    <select
                      value={noteForm.category}
                      onChange={handleNoteChange('category')}
                    >
                      <option value="Note">Note</option>
                      <option value="Announcement">Announcement</option>
                    </select>
                    <button type="submit">Post update</button>
                  </div>
                </form>
                <div className="notes-list">
                  {notes.length === 0 ? (
                    <p className="empty-state">No notes yet.</p>
                  ) : (
                    notes.map((note) => (
                      <div key={note.id} className="notes-card">
                        <div>
                          <p className="notes-title">{note.title}</p>
                          <p className="notes-detail">{note.detail}</p>
                        </div>
                        <div className="notes-meta">
                          <span className="notes-tag">{note.category}</span>
                          <span className="notes-date">{note.createdAt}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
