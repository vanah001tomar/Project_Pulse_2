import React, { useCallback, useEffect, useMemo, useState } from 'react'
import './Dashboard.css'

// ============================================================================
// STARTER DATA - These are the default values shown when you first use the app
// ============================================================================

// Default milestones (big project goals)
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

// Default deliverables (smaller tasks under milestones)
const defaultDeliverables = [
  {
    id: 101,
    milestoneId: 2, // Belongs to milestone #2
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
    milestoneId: 3, // Belongs to milestone #3
    title: 'Feature suggestion intake form',
    status: 'not-started',
  },
]

// Default activity feed (recent actions)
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

// Default notes & announcements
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

// ============================================================================
// MAIN DASHBOARD COMPONENT
// ============================================================================

function Dashboard({
  currentUser,        // Who's logged in
  onLogout,          // Function to call when logging out
  theme,             // 'light' or 'dark' mode
  onThemeToggle,     // Function to switch themes
  initialProjectId,  // Which project to show (if specified)
  onBackToProjects,  // Function to go back to projects list
}) {
  // ==========================================================================
  // STORAGE KEYS - Where we save data in localStorage (browser memory)
  // ==========================================================================
  
  const deliverablesStorageKey = useMemo(() => 'pp_deliverables', [])
  const suggestionsStorageKey = useMemo(() => 'pp_suggestions', [])
  const activityStorageKey = useMemo(() => 'pp_activity', [])
  const projectsStorageKey = useMemo(() => 'pp_projects', [])
  const notesStorageKey = useMemo(() => 'pp_notes', [])

  // ==========================================================================
  // HELPER FUNCTIONS - Utilities for reading/cleaning data
  // ==========================================================================

  /**
   * Safely read data from localStorage
   * @param {string} key - The storage key to look up
   * @param {any} fallback - Default value if nothing is saved
   * @returns {any} - The stored data or fallback
   */
  const readStorage = (key, fallback) => {
    try {
      // Try to get the saved data
      const stored = localStorage.getItem(key)
      
      // Convert from string to JavaScript object
      const parsed = stored ? JSON.parse(stored) : fallback
      
      // Safety check: Make sure it's an array
      return Array.isArray(parsed) ? parsed : fallback
    } catch (error) {
      // If anything goes wrong, use the fallback
      console.error('Error reading storage:', error)
      return fallback
    }
  }

  /**
   * Clean up old deliverable data format
   * Converts: completed: true → status: 'done'
   */
  const normalizeDeliverables = (items) =>
    items.map((item) => {
      // Already has status field? Keep it as-is
      if (item.status) {
        return item
      }
      // Old format with 'completed' field? Convert it
      if (item.completed === true) {
        return { ...item, status: 'done' }
      }
      // Otherwise, mark as not started
      return { ...item, status: 'not-started' }
    })

  /**
   * Clean up suggestion data (ensure valid like counts)
   */
  const normalizeSuggestions = (items) =>
    items.map((item) => ({
      ...item,
      // Make sure likeCount is a valid number (default to 0)
      likeCount: Number.isFinite(item.likeCount) ? item.likeCount : 0,
      // Make sure liked is a boolean (default to false)
      liked: item.liked === true,
    }))

  // ==========================================================================
  // STATE - The component's memory (data that can change)
  // ==========================================================================

  // --- Projects Data ---
  const [projects] = useState(() =>
    readStorage(projectsStorageKey, [
      {
        id: 1,
        name: 'Project Pulse v1',
        owner: 'Product Team',
        status: 'In Progress',
      },
    ])
  )

  // Which project is currently selected
  const [selectedProjectId, setSelectedProjectId] = useState(() => {
    const initialProjects = readStorage(projectsStorageKey, [])
    
    // Use the project passed as prop if available
    if (initialProjectId) {
      return initialProjectId
    }
    
    // Otherwise, select the first project
    return initialProjects[0]?.id || null
  })

  // --- Main Data States ---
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

  // --- Form States (what user is typing) ---
  
  // Suggestion form (for submitting new ideas)
  const [suggestionForm, setSuggestionForm] = useState({
    title: '',
    detail: '',
    category: 'Other',
  })

  // Note/announcement form
  const [noteForm, setNoteForm] = useState({
    title: '',
    detail: '',
    category: 'Note',
  })

  // --- UI Filter & Sort States ---
  const [milestoneFilter, setMilestoneFilter] = useState('all') // 'all', 'in-progress', 'completed'
  const [milestoneSort, setMilestoneSort] = useState('dueDate') // 'dueDate' or 'title'

  // Which milestone groups are expanded (showing deliverables)
  // Using a Set for fast lookups: mySet.has(id) is super fast!
  const [openMilestoneGroups, setOpenMilestoneGroups] = useState(() =>
    new Set(defaultMilestones.map((milestone) => milestone.id))
  )

  // --- Modal States (popup windows) ---
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false)
  const [isDeliverableModalOpen, setIsDeliverableModalOpen] = useState(false)

  // Create Milestone form
  const [milestoneForm, setMilestoneForm] = useState({
    title: '',
    description: '',
    status: 'In Progress',
    dueDate: '',
  })

  // Create Deliverable form
  const [deliverableForm, setDeliverableForm] = useState({
    title: '',
    milestoneId: '',
    dueDate: '',
    notes: '',
    status: 'not-started',
  })

  // ==========================================================================
  // SCORING SYSTEM - How we calculate progress percentages
  // ==========================================================================
  
  const statusWeights = {
    'not-started': 0,    // 0% complete
    'in-progress': 0.5,  // 50% complete
    done: 1,             // 100% complete
  }

  // ==========================================================================
  // HELPER FUNCTIONS - Calculations and utilities
  // ==========================================================================

  /**
   * Create unique storage key for each project
   * Example: 'pp_deliverables' + project 42 = 'pp_deliverables_42'
   */
  const getProjectKey = useCallback(
    (baseKey) => {
      if (selectedProjectId) {
        return `${baseKey}_${selectedProjectId}`
      }
      return baseKey
    },
    [selectedProjectId]
  )

  /**
   * Calculate overall progress percentage
   * Formula: (sum of all weights) / (total items) * 100
   */
  const totalWeight = deliverables.reduce(
    (sum, item) => {
      const weight = statusWeights[item.status] ?? 0
      return sum + weight
    },
    0 // Start sum at 0
  )

  const progressPercent = deliverables.length
    ? Math.round((totalWeight / deliverables.length) * 100)
    : 0 // If no deliverables, progress is 0%

  /**
   * Auto-calculate milestone status based on its deliverables
   * Rules:
   * - All deliverables done → 'Completed'
   * - Some started → 'In Progress'
   * - None started → 'Planned'
   */
  const deriveMilestoneStatus = useCallback(
    (milestoneId, fallbackStatus) => {
      // Find all deliverables belonging to this milestone
      const milestoneDeliverables = deliverables.filter(
        (item) => item.milestoneId === milestoneId
      )

      // If no deliverables, use the manually set status
      if (milestoneDeliverables.length === 0) {
        return fallbackStatus
      }

      // Count how many are done
      const completedCount = milestoneDeliverables.filter(
        (item) => item.status === 'done'
      ).length

      // All done? Milestone is complete!
      if (completedCount === milestoneDeliverables.length) {
        return 'Completed'
      }

      // Check if any deliverable has been started
      const hasStartedWork = milestoneDeliverables.some(
        (item) => item.status !== 'not-started'
      )

      // Some work started? In progress. Otherwise, planned.
      return hasStartedWork ? 'In Progress' : 'Planned'
    },
    [deliverables]
  )

  /**
   * Create version of milestones with auto-calculated statuses
   */
  const derivedMilestones = useMemo(
    () =>
      milestones.map((milestone) => ({
        ...milestone,
        // Override status with calculated value
        status: deriveMilestoneStatus(milestone.id, milestone.status),
      })),
    [milestones, deriveMilestoneStatus]
  )

  /**
   * Count how many milestones are overdue
   */
  const overdueMilestones = derivedMilestones.filter((milestone) => {
    // Completed milestones can't be overdue
    if (milestone.status === 'Completed') {
      return false
    }

    // Convert due date string to Date object
    const dueDate = new Date(milestone.dueDate)

    // Check if date is valid AND is in the past
    const isValidDate = Number.isFinite(dueDate.getTime())
    const isPastDue = dueDate < new Date()

    return isValidDate && isPastDue
  }).length

  /**
   * Calculate overall project health
   * Priority: Delayed > On Track > At Risk
   */
  const healthStatus = useMemo(() => {
    // Any overdue milestones? Automatically delayed!
    if (overdueMilestones > 0) {
      return 'Delayed'
    }

    // 80%+ complete? On track!
    if (progressPercent >= 80) {
      return 'On Track'
    }

    // Otherwise, at risk
    return 'At Risk'
  }, [progressPercent, overdueMilestones])

  /**
   * Convert health status to CSS class name
   * Example: 'On Track' → 'on-track'
   */
  const healthStatusClass = healthStatus
    .replace(/\s+/g, '-')  // Replace spaces with hyphens
    .toLowerCase()          // Convert to lowercase

  // ==========================================================================
  // EVENT HANDLERS - Functions that run when user interacts with UI
  // ==========================================================================

  /**
   * Handle checking/unchecking a deliverable checkbox
   */
  const handleToggleDeliverable = (id, isChecked) => {
    // Update the deliverable's status
    const updatedDeliverables = deliverables.map((item) => {
      if (item.id === id) {
        // This is the one that was clicked
        return {
          ...item,
          status: isChecked ? 'done' : 'not-started',
        }
      }
      // Not the clicked one, keep unchanged
      return item
    })

    // Update React state (triggers re-render)
    setDeliverables(updatedDeliverables)

    // Save to localStorage (persists after page refresh)
    localStorage.setItem(
      getProjectKey(deliverablesStorageKey),
      JSON.stringify(updatedDeliverables)
    )

    // Add activity log entry
    const changedDeliverable = updatedDeliverables.find((item) => item.id === id)
    const statusLabel = changedDeliverable.status.replace('-', ' ')

    const newActivityEntry = {
      id: Date.now(), // Use timestamp as unique ID
      text: `Deliverable "${changedDeliverable.title}" marked ${statusLabel}.`,
      date: 'Just now',
    }

    // Add new activity to the top, keep only 6 most recent
    const updatedActivity = [newActivityEntry, ...activity].slice(0, 6)

    setActivity(updatedActivity)
    localStorage.setItem(
      getProjectKey(activityStorageKey),
      JSON.stringify(updatedActivity)
    )
  }

  /**
   * Update suggestion form as user types
   * This is a "higher-order function" - returns a function
   */
  const handleSuggestionChange = (fieldName) => (event) => {
    setSuggestionForm((previousForm) => ({
      ...previousForm,
      [fieldName]: event.target.value, // Update the specific field
    }))
  }

  /**
   * Submit a new suggestion
   */
  const handleSuggestionSubmit = (event) => {
    // Prevent form from refreshing the page
    event.preventDefault()

    // Clean up input (remove extra spaces)
    const cleanTitle = suggestionForm.title.trim()
    const cleanDetail = suggestionForm.detail.trim()

    // Validate: both fields required
    if (!cleanTitle || !cleanDetail) {
      return // Don't submit if fields are empty
    }

    // Create new suggestion object
    const newSuggestion = {
      id: Date.now(),
      title: cleanTitle,
      detail: cleanDetail,
      category: suggestionForm.category || 'Other',
      createdAt: 'Just now',
      likeCount: 0,
      liked: false,
    }

    // Add to beginning of suggestions list
    const updatedSuggestions = [newSuggestion, ...suggestions]

    setSuggestions(updatedSuggestions)
    localStorage.setItem(
      getProjectKey(suggestionsStorageKey),
      JSON.stringify(updatedSuggestions)
    )

    // Log activity
    const activityEntry = {
      id: Date.now() + 1, // Add 1 to avoid ID collision
      text: `New suggestion submitted: "${cleanTitle}".`,
      date: 'Just now',
    }

    const updatedActivity = [activityEntry, ...activity].slice(0, 6)
    setActivity(updatedActivity)
    localStorage.setItem(
      getProjectKey(activityStorageKey),
      JSON.stringify(updatedActivity)
    )

    // Reset form to blank
    setSuggestionForm({ title: '', detail: '', category: 'Other' })
  }

  /**
   * Toggle like button on a suggestion
   */
  const handleToggleSuggestionLike = (id) => {
    const updatedSuggestions = suggestions.map((suggestion) => {
      if (suggestion.id !== id) {
        return suggestion // Not the one clicked, keep unchanged
      }

      // Toggle liked status
      const newLikedStatus = !suggestion.liked

      // Update count: +1 if now liked, -1 if unliked
      const newCount = Math.max(
        0, // Don't allow negative counts
        suggestion.likeCount + (newLikedStatus ? 1 : -1)
      )

      return {
        ...suggestion,
        liked: newLikedStatus,
        likeCount: newCount,
      }
    })

    setSuggestions(updatedSuggestions)
    localStorage.setItem(
      getProjectKey(suggestionsStorageKey),
      JSON.stringify(updatedSuggestions)
    )
  }

  /**
   * Update note form as user types
   */
  const handleNoteChange = (fieldName) => (event) => {
    setNoteForm((previousForm) => ({
      ...previousForm,
      [fieldName]: event.target.value,
    }))
  }

  /**
   * Submit a new note or announcement
   */
  const handleNoteSubmit = (event) => {
    event.preventDefault()

    const cleanTitle = noteForm.title.trim()
    const cleanDetail = noteForm.detail.trim()
    const category = noteForm.category

    // Validate
    if (!cleanTitle || !cleanDetail) {
      return
    }

    // Create note
    const newNote = {
      id: Date.now(),
      title: cleanTitle,
      detail: cleanDetail,
      category: category,
      createdAt: 'Just now',
    }

    const updatedNotes = [newNote, ...notes]
    setNotes(updatedNotes)
    localStorage.setItem(
      getProjectKey(notesStorageKey),
      JSON.stringify(updatedNotes)
    )

    // Log activity
    const activityEntry = {
      id: Date.now() + 3,
      text: `New ${category.toLowerCase()} posted: "${cleanTitle}".`,
      date: 'Just now',
    }

    const updatedActivity = [activityEntry, ...activity].slice(0, 6)
    setActivity(updatedActivity)
    localStorage.setItem(
      getProjectKey(activityStorageKey),
      JSON.stringify(updatedActivity)
    )

    // Reset form
    setNoteForm({ title: '', detail: '', category: 'Note' })
  }

  /**
   * Calculate progress percentage for a specific milestone
   */
  const getMilestoneProgress = (milestoneId) => {
    // Get all deliverables for this milestone
    const milestoneDeliverables = deliverables.filter(
      (item) => item.milestoneId === milestoneId
    )

    // No deliverables? 0% progress
    if (milestoneDeliverables.length === 0) {
      return 0
    }

    // Sum up the weights
    const totalScore = milestoneDeliverables.reduce(
      (sum, item) => sum + (statusWeights[item.status] ?? 0),
      0
    )

    // Calculate percentage
    return Math.round((totalScore / milestoneDeliverables.length) * 100)
  }

  // ==========================================================================
  // EFFECTS - Code that runs at specific times (on mount, on updates)
  // ==========================================================================

  /**
   * Auto-select first project if none selected
   */
  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id)
    }
  }, [projects, selectedProjectId])

  /**
   * Handle initial project ID from props
   */
  useEffect(() => {
    if (initialProjectId) {
      setSelectedProjectId(initialProjectId)
    }
  }, [initialProjectId])

  /**
   * Load project-specific data when project changes
   */
  useEffect(() => {
    if (!selectedProjectId) return

    // Load data for this specific project
    const projectDeliverables = normalizeDeliverables(
      readStorage(getProjectKey(deliverablesStorageKey), defaultDeliverables)
    )
    const projectSuggestions = readStorage(getProjectKey(suggestionsStorageKey), [])
    const projectNotes = readStorage(getProjectKey(notesStorageKey), defaultNotes)
    const projectMilestones = readStorage('pp_milestones', defaultMilestones)
    const projectActivity = readStorage(
      getProjectKey(activityStorageKey),
      defaultActivity
    )

    // Update all states
    setDeliverables(projectDeliverables)
    setSuggestions(normalizeSuggestions(projectSuggestions))
    setNotes(projectNotes)
    setMilestones(projectMilestones)
    setActivity(projectActivity)
  }, [
    selectedProjectId,
    deliverablesStorageKey,
    suggestionsStorageKey,
    notesStorageKey,
    activityStorageKey,
    getProjectKey,
  ])

  // ==========================================================================
  // DERIVED VALUES - Calculated data based on state
  // ==========================================================================

  const activeProject = projects.find((project) => project.id === selectedProjectId)

  // Milestone counts
  const milestoneTotal = derivedMilestones.length
  const milestoneCompleted = derivedMilestones.filter(
    (milestone) => milestone.status === 'Completed'
  ).length

  // Deliverable counts
  const deliverableTotal = deliverables.length
  const deliverableCompleted = deliverables.filter(
    (item) => item.status === 'done'
  ).length

  /**
   * Group deliverables under their parent milestones
   */
  const milestoneGroups = useMemo(() => {
    return derivedMilestones.map((milestone) => ({
      ...milestone,
      deliverables: deliverables.filter(
        (item) => item.milestoneId === milestone.id
      ),
    }))
  }, [derivedMilestones, deliverables])

  /**
   * Filter and sort milestones based on user selection
   */
  const filteredMilestones = milestoneGroups
    .filter((milestone) => {
      // Filter by status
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
      // Sort by selected option
      if (milestoneSort === 'dueDate') {
        return new Date(a.dueDate) - new Date(b.dueDate)
      }
      // Sort alphabetically
      return a.title.localeCompare(b.title)
    })

  // ==========================================================================
  // MODAL HANDLERS - Functions for opening/closing popups
  // ==========================================================================

  /**
   * Toggle a milestone group (expand/collapse)
   */
  const toggleMilestoneGroup = (id) => {
    setOpenMilestoneGroups((previousSet) => {
      // Clone the Set (can't modify directly)
      const newSet = new Set(previousSet)

      if (newSet.has(id)) {
        newSet.delete(id) // Was open, now close it
      } else {
        newSet.add(id) // Was closed, now open it
      }

      return newSet
    })
  }

  /**
   * Update milestone form field
   */
  const updateMilestoneField = (fieldName) => (event) => {
    setMilestoneForm((prev) => ({ ...prev, [fieldName]: event.target.value }))
  }

  /**
   * Update deliverable form field
   */
  const updateDeliverableField = (fieldName) => (event) => {
    setDeliverableForm((prev) => ({ ...prev, [fieldName]: event.target.value }))
  }

  /**
   * Open the Create Milestone modal
   */
  const openMilestoneModal = () => setIsMilestoneModalOpen(true)

  /**
   * Close milestone modal and reset form
   */
  const closeMilestoneModal = () => {
    setIsMilestoneModalOpen(false)
    setMilestoneForm({
      title: '',
      description: '',
      status: 'In Progress',
      dueDate: '',
    })
  }

  /**
   * Open the Create Deliverable modal
   * Optionally pre-select a milestone
   */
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

  /**
   * Close deliverable modal and reset form
   */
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

  /**
   * Create a new milestone
   */
  const handleCreateMilestone = (event) => {
    event.preventDefault()

    const cleanTitle = milestoneForm.title.trim()

    // Validate
    if (!cleanTitle) return

    // Create milestone
    const newMilestone = {
      id: Date.now(),
      title: cleanTitle,
      description: milestoneForm.description.trim() || 'No description added yet.',
      dueDate: milestoneForm.dueDate || 'TBD',
      status: milestoneForm.status,
    }

    const updatedMilestones = [newMilestone, ...milestones]
    setMilestones(updatedMilestones)
    localStorage.setItem('pp_milestones', JSON.stringify(updatedMilestones))

    // Auto-expand the new milestone
    setOpenMilestoneGroups((prev) => new Set(prev).add(newMilestone.id))

    closeMilestoneModal()
  }

  /**
   * Create a new deliverable
   */
  const handleCreateDeliverable = (event) => {
    event.preventDefault()

    const cleanTitle = deliverableForm.title.trim()

    // Validate
    if (!cleanTitle || !deliverableForm.milestoneId) return

    // Create deliverable
    const newDeliverable = {
      id: Date.now(),
      milestoneId: Number(deliverableForm.milestoneId),
      title: cleanTitle,
      status: deliverableForm.status,
      dueDate: deliverableForm.dueDate || 'TBD',
      notes: deliverableForm.notes.trim(),
    }

    const updatedDeliverables = [newDeliverable, ...deliverables]
    setDeliverables(updatedDeliverables)
    localStorage.setItem(
      getProjectKey(deliverablesStorageKey),
      JSON.stringify(updatedDeliverables)
    )

    // Auto-expand the parent milestone
    setOpenMilestoneGroups((prev) =>
      new Set(prev).add(Number(deliverableForm.milestoneId))
    )

    closeDeliverableModal()
  }

  // ==========================================================================
  // RENDER - The actual HTML/JSX that gets displayed
  // ==========================================================================

  return (
    <div className="dashboard-page">
      {/* ====== TOP BAR ====== */}
      <header className="dashboard-topbar">
        <div className="topbar-left">
          {/* Back button (only show if handler exists) */}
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

        {/* Search bar */}
        <div className="topbar-search">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search milestones, deliverables..." />
        </div>

        {/* Right side actions */}
        <div className="topbar-actions">
          {/* Health status pill */}
          <span className={`health-pill health-${healthStatusClass}`}>
            Health: {healthStatus}
          </span>

          {/* Theme toggle */}
          <button className="icon-button" onClick={onThemeToggle}>
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {/* Logout */}
          <button className="icon-button" onClick={onLogout}>
            ⎋
          </button>

          {/* User initial */}
          <div className="user-chip">
            {currentUser?.name ? currentUser.name.charAt(0) : 'U'}
          </div>
        </div>
      </header>

      {/* ====== PROJECT OVERVIEW SECTION ====== */}
      <section className="overview-card">
        <div className="overview-title">
          <h2>Project Overview</h2>
        </div>
        <div className="overview-content">
          {/* Circular progress indicator */}
          <div className="progress-ring">
            <div
              className="progress-ring-circle"
              style={{ '--progress': progressPercent }}
            >
              <span>{progressPercent}%</span>
            </div>
            <p>Overall Progress</p>
          </div>

          {/* Metric cards */}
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

          {/* Description */}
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

      {/* ====== MILESTONES SECTION ====== */}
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

        {/* Filter and sort controls */}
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

        {/* Milestone cards */}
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

      {/* ====== DELIVERABLES SECTION (Collapsible Groups) ====== */}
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
              {/* Group header (clickable to expand/collapse) */}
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

              {/* Deliverable list (only shown if expanded) */}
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

      {/* ====== FEATURE SUGGESTIONS SECTION ====== */}
      <section className="suggestions-section">
        <div className="section-header-row">
          <div>
            <h2>Feature Suggestions</h2>
            <p>Share your ideas and vote on features that matter</p>
          </div>
        </div>

        <div className="suggestions-grid">
          {/* Left: Submission form */}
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

          {/* Right: List of suggestions */}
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

      {/* ====== ACTIVITY SNAPSHOT SECTION ====== */}
      <section className="activity-section">
        <div className="section-header-row">
          <div>
            <h2>Activity Snapshot</h2>
            <p>Recent project updates and changes</p>
          </div>
        </div>

        <div className="activity-list-card">
          {activity.map((item) => {
            // Determine activity type based on text content
            const text = item.text || ''
            let activityType = 'note'

            if (text.toLowerCase().includes('milestone')) activityType = 'milestone'
            if (text.toLowerCase().includes('deliverable')) activityType = 'deliverable'
            if (text.toLowerCase().includes('suggestion')) activityType = 'suggestion'
            if (text.toLowerCase().includes('like')) activityType = 'like'

            return (
              <div key={item.id} className={`activity-item ${activityType}`}>
                <div className="activity-icon">
                  {activityType === 'milestone' && '📌'}
                  {activityType === 'deliverable' && '✅'}
                  {activityType === 'suggestion' && '✚'}
                  {activityType === 'like' && '❤'}
                  {activityType === 'note' && '•'}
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

      {/* ====== NOTES & ANNOUNCEMENTS SECTION ====== */}
      <section className="notes-section">
        <div className="section-header-row">
          <div>
            <h2>Notes & Announcements</h2>
            <p>Project notes and team announcements (Markdown supported)</p>
          </div>
        </div>

        <div className="notes-split">
          {/* Left: Editor */}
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

          {/* Right: Preview and list */}
          <div className="notes-preview-card">
            <h3>Preview</h3>

            {/* Live preview of current form */}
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

            {/* List of posted notes */}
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

      {/* ====== CREATE DELIVERABLE MODAL ====== */}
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

      {/* ====== CREATE MILESTONE MODAL ====== */}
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
