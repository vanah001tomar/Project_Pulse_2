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

function Dashboard({
  currentUser,
  onLogout,
  theme,
  onThemeToggle,
  initialProjectId,
  onBackToProjects,
}) {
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
    if (initialProjectId) {
      return initialProjectId
    }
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
    category: 'Other',
  })
  const [noteForm, setNoteForm] = useState({
    title: '',
    detail: '',
    category: 'Note',
  })
  const [milestoneFilter, setMilestoneFilter] = useState('all')
  const [milestoneSort, setMilestoneSort] = useState('dueDate')
  const [openMilestoneGroups, setOpenMilestoneGroups] = useState(() =>
    new Set(defaultMilestones.map((milestone) => milestone.id))
  )
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false)
  const [isDeliverableModalOpen, setIsDeliverableModalOpen] = useState(false)
  const [milestoneForm, setMilestoneForm] = useState({
    title: '',
    description: '',
    status: 'In Progress',
    dueDate: '',
  })
  const [deliverableForm, setDeliverableForm] = useState({
    title: '',
    milestoneId: '',
    dueDate: '',
    notes: '',
    status: 'not-started',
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

  const handleToggleDeliverable = (id, isChecked) => {
    const nextDeliverables = deliverables.map((item) =>
      item.id === id
        ? { ...item, status: isChecked ? 'done' : 'not-started' }
        : item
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
      category: suggestionForm.category || 'Other',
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

    setSuggestionForm({ title: '', detail: '', category: 'Other' })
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

  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id)
    }
  }, [projects, selectedProjectId])

  useEffect(() => {
    if (initialProjectId) {
      setSelectedProjectId(initialProjectId)
    }
  }, [initialProjectId])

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
  const milestoneTotal = derivedMilestones.length
  const milestoneCompleted = derivedMilestones.filter(
    (milestone) => milestone.status === 'Completed'
  ).length
  const deliverableTotal = deliverables.length
  const deliverableCompleted = deliverables.filter(
    (item) => item.status === 'done'
  ).length
  const milestoneGroups = useMemo(() => {
    return derivedMilestones.map((milestone) => ({
      ...milestone,
      deliverables: deliverables.filter(
        (item) => item.milestoneId === milestone.id
      ),
    }))
  }, [derivedMilestones, deliverables])
  const filteredMilestones = milestoneGroups
    .filter((milestone) => {
      if (milestoneFilter === 'all') return true
      if (milestoneFilter === 'in-progress') {
        return milestone.status === 'In Progress'
      }
      if (milestoneFilter === 'completed') {
        return milestone.status === 'Completed'
      }
      return true
    })
    .sort((a, b) => {
      if (milestoneSort === 'dueDate') {
        return new Date(a.dueDate) - new Date(b.dueDate)
      }
      return a.title.localeCompare(b.title)
    })

  const toggleMilestoneGroup = (id) => {
    setOpenMilestoneGroups((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const updateMilestoneField = (field) => (event) => {
    setMilestoneForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const updateDeliverableField = (field) => (event) => {
    setDeliverableForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const openMilestoneModal = () => setIsMilestoneModalOpen(true)
  const closeMilestoneModal = () => {
    setIsMilestoneModalOpen(false)
    setMilestoneForm({
      title: '',
      description: '',
      status: 'In Progress',
      dueDate: '',
    })
  }

  const openDeliverableModal = (milestoneId) => {
    const fallbackMilestone = derivedMilestones[0]?.id || ''
    setDeliverableForm((prev) => ({
      ...prev,
      milestoneId:
        typeof milestoneId !== 'undefined'
          ? String(milestoneId)
          : prev.milestoneId || String(fallbackMilestone),
    }))
    setIsDeliverableModalOpen(true)
  }

  const closeDeliverableModal = () => {
    setIsDeliverableModalOpen(false)
    setDeliverableForm({
      title: '',
      milestoneId: '',
      dueDate: '',
      notes: '',
      status: 'not-started',
    })
  }

  const handleCreateMilestone = (event) => {
    event.preventDefault()
    const title = milestoneForm.title.trim()
    if (!title) return
    const entry = {
      id: Date.now(),
      title,
      description: milestoneForm.description.trim() || 'No description added yet.',
      dueDate: milestoneForm.dueDate || 'TBD',
      status: milestoneForm.status,
    }
    const nextMilestones = [entry, ...milestones]
    setMilestones(nextMilestones)
    localStorage.setItem('pp_milestones', JSON.stringify(nextMilestones))
    setOpenMilestoneGroups((prev) => new Set(prev).add(entry.id))
    closeMilestoneModal()
  }

  const handleCreateDeliverable = (event) => {
    event.preventDefault()
    const title = deliverableForm.title.trim()
    if (!title || !deliverableForm.milestoneId) return
    const entry = {
      id: Date.now(),
      milestoneId: Number(deliverableForm.milestoneId),
      title,
      status: deliverableForm.status,
      dueDate: deliverableForm.dueDate || 'TBD',
      notes: deliverableForm.notes.trim(),
    }
    const nextDeliverables = [entry, ...deliverables]
    setDeliverables(nextDeliverables)
    localStorage.setItem(
      getProjectKey(deliverablesStorageKey),
      JSON.stringify(nextDeliverables)
    )
    setOpenMilestoneGroups((prev) =>
      new Set(prev).add(Number(deliverableForm.milestoneId))
    )
    closeDeliverableModal()
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-topbar">
        <div className="topbar-left">
          {onBackToProjects ? (
            <button className="icon-button" onClick={onBackToProjects}>
              ←
            </button>
          ) : null}
          <div>
            <h1>{activeProject?.name || 'Project Pulse'}</h1>
            <p>Project Visibility Dashboard</p>
          </div>
        </div>
        <div className="topbar-search">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search milestones, deliverables..." />
        </div>
        <div className="topbar-actions">
          <span className={`health-pill health-${healthStatusClass}`}>
            Health: {healthStatus}
          </span>
          <button className="icon-button" onClick={onThemeToggle}>
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button className="icon-button" onClick={onLogout}>
            ⎋
          </button>
          <div className="user-chip">
            {currentUser?.name ? currentUser.name.charAt(0) : 'U'}
          </div>
        </div>
      </header>

      <section className="overview-card">
        <div className="overview-title">
          <h2>Project Overview</h2>
        </div>
        <div className="overview-content">
          <div className="progress-ring">
            <div
              className="progress-ring-circle"
              style={{ '--progress': progressPercent }}
            >
              <span>{progressPercent}%</span>
            </div>
            <p>Overall Progress</p>
          </div>
          <div className="overview-metrics">
            <div className="metric-card">
              <span>Milestones</span>
              <p>
                {milestoneCompleted}/{milestoneTotal}
              </p>
            </div>
            <div className="metric-card">
              <span>Deliverables</span>
              <p>
                {deliverableCompleted}/{deliverableTotal}
              </p>
            </div>
          </div>
          <div className="overview-description">
            <p>
              {activeProject?.description ||
                'Complete redesign of our mobile application with improved UX and performance.'}
            </p>
            <button type="button" className="link-button">
              View notes and announcements →
            </button>
          </div>
        </div>
      </section>

      <section className="milestones-section">
        <div className="section-header-row">
          <div>
            <h2>Milestones</h2>
            <p>Track project milestones and their status</p>
          </div>
          <button className="primary-button" onClick={openMilestoneModal}>
            + New Milestone
          </button>
        </div>
        <div className="milestone-controls">
          <div className="filter-pill-group">
            <button
              className={`filter-pill ${
                milestoneFilter === 'all' ? 'active' : ''
              }`}
              onClick={() => setMilestoneFilter('all')}
            >
              All
            </button>
            <button
              className={`filter-pill ${
                milestoneFilter === 'in-progress' ? 'active' : ''
              }`}
              onClick={() => setMilestoneFilter('in-progress')}
            >
              In Progress
            </button>
            <button
              className={`filter-pill ${
                milestoneFilter === 'completed' ? 'active' : ''
              }`}
              onClick={() => setMilestoneFilter('completed')}
            >
              Completed
            </button>
          </div>
          <div className="milestone-sort">
            <span>Sort:</span>
            <select
              value={milestoneSort}
              onChange={(event) => setMilestoneSort(event.target.value)}
            >
              <option value="dueDate">Due Date</option>
              <option value="title">Title</option>
            </select>
          </div>
        </div>
        <div className="milestone-cards">
          {filteredMilestones.map((milestone) => (
            <div key={milestone.id} className="milestone-card">
              <div className="milestone-card-top">
                <div>
                  <h3>{milestone.title}</h3>
                  <p>
                    Due: {milestone.dueDate} · {getMilestoneProgress(milestone.id)}%
                    complete
                  </p>
                </div>
                <span
                  className={`status-chip status-${milestone.status
                    .replace(/\s+/g, '-')
                    .toLowerCase()}`}
                >
                  {milestone.status}
                </span>
              </div>
              <div className="milestone-progress-bar">
                <span
                  style={{ width: `${getMilestoneProgress(milestone.id)}%` }}
                />
              </div>
              <p className="milestone-description">{milestone.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="deliverables-section">
        <div className="section-header-row">
          <div>
            <h2>Deliverables</h2>
            <p>Manage deliverables and track completion progress</p>
          </div>
          <button className="primary-button" onClick={openDeliverableModal}>
            + New Deliverable
          </button>
        </div>
        <div className="deliverable-groups">
          {milestoneGroups.map((milestone) => (
            <div key={milestone.id} className="deliverable-group">
              <button
                type="button"
                className="deliverable-group-header"
                onClick={() => toggleMilestoneGroup(milestone.id)}
              >
                <div>
                  <h3>{milestone.title}</h3>
                  <div className="deliverable-group-progress">
                    <span style={{ width: `${getMilestoneProgress(milestone.id)}%` }} />
                  </div>
                </div>
                <span className="chevron">
                  {openMilestoneGroups.has(milestone.id) ? '▾' : '▸'}
                </span>
              </button>
              {openMilestoneGroups.has(milestone.id) ? (
                <div className="deliverable-items">
                  <button
                    type="button"
                    className="inline-link"
                    onClick={(event) => {
                      event.stopPropagation()
                      openDeliverableModal(milestone.id)
                    }}
                  >
                    + Add deliverable to {milestone.title}
                  </button>
                  {milestone.deliverables.map((item) => (
                    <label key={item.id} className="deliverable-item">
                      <input
                        type="checkbox"
                        checked={item.status === 'done'}
                        onChange={(event) =>
                          handleToggleDeliverable(item.id, event.target.checked)
                        }
                      />
                      <span className={item.status === 'done' ? 'done' : ''}>
                        {item.title}
                      </span>
                    </label>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="suggestions-section">
        <div className="section-header-row">
          <div>
            <h2>Feature Suggestions</h2>
            <p>Share your ideas and vote on features that matter</p>
          </div>
        </div>
        <div className="suggestions-grid">
          <div className="suggestion-form-card">
            <h3>Share Your Idea</h3>
            <p>Help us improve the project</p>
            <form className="suggestion-form" onSubmit={handleSuggestionSubmit}>
              <label>
                Title *
                <input
                  type="text"
                  placeholder="What feature would you like to see?"
                  value={suggestionForm.title}
                  onChange={handleSuggestionChange('title')}
                />
              </label>
              <label>
                Description
                <textarea
                  placeholder="Tell us more about your idea... (optional)"
                  value={suggestionForm.detail}
                  onChange={handleSuggestionChange('detail')}
                  rows={4}
                />
              </label>
              <label>
                Category
                <select
                  value={suggestionForm.category}
                  onChange={handleSuggestionChange('category')}
                >
                  <option value="UX">UX</option>
                  <option value="Performance">Performance</option>
                  <option value="Integration">Integration</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <button type="submit">Submit Suggestion</button>
            </form>
          </div>
          <div className="suggestions-list-card">
            <div className="suggestions-header">
              <div>
                <h3>{suggestions.length} Suggestions</h3>
                <span>{Math.min(suggestions.length, 2)} popular</span>
              </div>
              <div className="suggestions-sort">
                <span>Sort:</span>
                <select>
                  <option>Newest</option>
                  <option>Most liked</option>
                </select>
              </div>
            </div>
            <div className="suggestion-list">
              {suggestions.length === 0 ? (
                <p className="empty-state">No suggestions yet.</p>
              ) : (
                suggestions.map((suggestion) => (
                  <div
                    key={suggestion.id}
                    className={`suggestion-card ${
                      suggestion.likeCount >= 5 ? 'highlight' : ''
                    }`}
                  >
                    <div className="suggestion-card-header">
                      <div>
                        <p className="suggestion-title">{suggestion.title}</p>
                        <div className="suggestion-tags">
                          <span className="suggestion-tag">
                            {suggestion.category || 'Other'}
                          </span>
                          <span className="suggestion-date">
                            {suggestion.createdAt}
                          </span>
                        </div>
                      </div>
                      {suggestion.likeCount >= 5 ? (
                        <span className="suggestion-badge">Popular</span>
                      ) : null}
                    </div>
                    <p className="suggestion-detail">{suggestion.detail}</p>
                    <div className="suggestion-divider" />
                    <div className="suggestion-footer">
                      <span className="suggestion-label">Feature suggestion</span>
                      <button
                        type="button"
                        className={`suggestion-like ${
                          suggestion.liked ? 'liked' : ''
                        }`}
                        onClick={() => handleToggleSuggestionLike(suggestion.id)}
                      >
                        {suggestion.likeCount} likes
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="activity-section">
        <div className="section-header-row">
          <div>
            <h2>Activity Snapshot</h2>
            <p>Recent project updates and changes</p>
          </div>
        </div>
        <div className="activity-list-card">
          {activity.map((item) => {
            const text = item.text || ''
            let type = 'note'
            if (text.toLowerCase().includes('milestone')) type = 'milestone'
            if (text.toLowerCase().includes('deliverable')) type = 'deliverable'
            if (text.toLowerCase().includes('suggestion')) type = 'suggestion'
            if (text.toLowerCase().includes('like')) type = 'like'
            return (
              <div key={item.id} className={`activity-item ${type}`}>
                <div className="activity-icon">
                  {type === 'milestone' && '📌'}
                  {type === 'deliverable' && '✅'}
                  {type === 'suggestion' && '✚'}
                  {type === 'like' && '❤'}
                  {type === 'note' && '•'}
                </div>
                <div>
                  <p>{item.text}</p>
                  <span>{item.date}</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="notes-section">
        <div className="section-header-row">
          <div>
            <h2>Notes & Announcements</h2>
            <p>Project notes and team announcements (Markdown supported)</p>
          </div>
        </div>
        <div className="notes-split">
          <div className="notes-editor-card">
            <h3>Editor</h3>
            <form className="notes-form" onSubmit={handleNoteSubmit}>
              <label className="notes-field">
                Title *
                <input
                  type="text"
                  placeholder="Add a short, clear title"
                  value={noteForm.title}
                  onChange={handleNoteChange('title')}
                  required
                />
              </label>
              <label className="notes-field">
                Category
                <select
                  value={noteForm.category}
                  onChange={handleNoteChange('category')}
                >
                  <option value="Note">Note</option>
                  <option value="Announcement">Announcement</option>
                </select>
              </label>
              <label className="notes-field">
                Message
                <textarea
                  rows={8}
                  placeholder="Share a note or announcement"
                  value={noteForm.detail}
                  onChange={handleNoteChange('detail')}
                />
              </label>
              <div className="notes-actions">
                <span className="notes-hint">
                  Tip: Use headings or bullet points for clarity.
                </span>
                <button type="submit">Post update</button>
              </div>
            </form>
          </div>
          <div className="notes-preview-card">
            <h3>Preview</h3>
            <div className="notes-preview">
              <p className="notes-preview-title">
                {noteForm.title || notes[0]?.title || 'Project Notes'}
              </p>
              <p className="notes-preview-body">
                {noteForm.detail ||
                  notes[0]?.detail ||
                  'Share updates with your team. Your latest note will appear here.'}
              </p>
              <div className="notes-preview-meta">
                <span className="notes-tag">
                  {noteForm.category || notes[0]?.category || 'Note'}
                </span>
                <span className="notes-date">
                  {noteForm.title || noteForm.detail
                    ? 'Draft'
                    : notes[0]?.createdAt || 'Just now'}
                </span>
              </div>
            </div>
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
        </div>
      </section>

      {isDeliverableModalOpen ? (
        <div className="dashboard-modal-overlay" onClick={closeDeliverableModal}>
          <div
            className="dashboard-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Create New Deliverable</h3>
            <form className="dashboard-modal-form" onSubmit={handleCreateDeliverable}>
              <label>
                Title *
                <input
                  type="text"
                  value={deliverableForm.title}
                  onChange={updateDeliverableField('title')}
                  placeholder="Add deliverable title"
                  required
                />
              </label>
              <label>
                Milestone *
                <select
                  value={deliverableForm.milestoneId}
                  onChange={updateDeliverableField('milestoneId')}
                  required
                >
                  <option value="">Select a milestone</option>
                  {derivedMilestones.map((milestone) => (
                    <option key={milestone.id} value={milestone.id}>
                      {milestone.title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Due Date
                <input
                  type="date"
                  value={deliverableForm.dueDate}
                  onChange={updateDeliverableField('dueDate')}
                />
              </label>
              <label>
                Notes
                <textarea
                  rows={3}
                  value={deliverableForm.notes}
                  onChange={updateDeliverableField('notes')}
                  placeholder="Add additional notes"
                />
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={deliverableForm.status === 'done'}
                  onChange={(event) =>
                    setDeliverableForm((prev) => ({
                      ...prev,
                      status: event.target.checked ? 'done' : 'not-started',
                    }))
                  }
                />
                Mark as completed
              </label>
              <div className="dashboard-modal-actions">
                <button type="submit" className="dashboard-modal-primary">
                  Create Deliverable
                </button>
                <button
                  type="button"
                  className="dashboard-modal-secondary"
                  onClick={closeDeliverableModal}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {isMilestoneModalOpen ? (
        <div className="dashboard-modal-overlay" onClick={closeMilestoneModal}>
          <div
            className="dashboard-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Create New Milestone</h3>
            <form className="dashboard-modal-form" onSubmit={handleCreateMilestone}>
              <label>
                Title *
                <input
                  type="text"
                  value={milestoneForm.title}
                  onChange={updateMilestoneField('title')}
                  placeholder="Add milestone title"
                  required
                />
              </label>
              <label>
                Status *
                <select
                  value={milestoneForm.status}
                  onChange={updateMilestoneField('status')}
                  required
                >
                  <option value="Planned">Planned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </label>
              <label>
                Due Date *
                <input
                  type="date"
                  value={milestoneForm.dueDate}
                  onChange={updateMilestoneField('dueDate')}
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  rows={3}
                  value={milestoneForm.description}
                  onChange={updateMilestoneField('description')}
                  placeholder="Describe the milestone"
                />
              </label>
              <div className="dashboard-modal-actions">
                <button type="submit" className="dashboard-modal-primary">
                  Create Milestone
                </button>
                <button
                  type="button"
                  className="dashboard-modal-secondary"
                  onClick={closeMilestoneModal}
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

export default Dashboard
