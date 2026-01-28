import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DndContext, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import usePortfolioStore from '../../store/usePortfolioStore'
import { ENTITY_LABELS } from '../../constants/statusFlow'
import './Portfolio.css'

// Draggable/Droppable Entity Row
const EntityRow = ({ 
  entity, 
  level, 
  onEdit, 
  onDelete, 
  onAddChild,
  onView,
  children 
}) => {
  const [isExpanded, setIsExpanded] = useState(true)
  const hasChildren = children && children.length > 0
  
  const { attributes, listeners, setNodeRef: setDragRef, isDragging } = useDraggable({
    id: `${entity.type}-${entity.id}`,
    data: { entity, type: entity.type }
  })

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `drop-${entity.type}-${entity.id}`,
    data: { entity, type: entity.type, acceptsChildren: level < 3 }
  })

  const statusKey = entity.status?.toLowerCase().replace(' ', '-') || 'planned'

  const getChildType = () => {
    switch (entity.type) {
      case 'theme': return 'initiative'
      case 'initiative': return 'epic'
      case 'epic': return 'feature'
      default: return null
    }
  }

  const childType = getChildType()

  return (
    <div 
      ref={setDropRef}
      className={`entity-row level-${level} ${isDragging ? 'dragging' : ''} ${isOver ? 'drop-target' : ''}`}
    >
      <div className="entity-row-header" ref={setDragRef}>
        <div className="entity-drag-handle" {...listeners} {...attributes}>
          ⋮⋮
        </div>

        {hasChildren && (
          <button 
            className={`entity-expand-btn ${isExpanded ? 'expanded' : ''}`}
            onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded) }}
          >
            ▶
          </button>
        )}

        {!hasChildren && <div style={{ width: 20 }} />}

        {entity.color && (
          <div 
            className="entity-color-bar" 
            style={{ backgroundColor: entity.color }} 
          />
        )}

        <span className={`entity-type-badge ${entity.type}`}>
          {entity.type}
        </span>

        <div className="entity-info">
          <h3>{entity.name}</h3>
          {entity.description && <p>{entity.description}</p>}
        </div>

        <div className="entity-meta">
          <div className="entity-progress">
            <div className="entity-progress-bar">
              <span style={{ width: `${entity.progress || 0}%` }} />
            </div>
            <span className="entity-progress-text">{entity.progress || 0}%</span>
          </div>

          <span className={`entity-status status-${statusKey}`}>
            {entity.status}
          </span>

          {entity.health && entity.health !== 'on-track' && (
            <span className={`entity-health ${entity.health}`} title={entity.health} />
          )}

          {entity.blockedBy && entity.blockedBy.length > 0 && (
            <span className="entity-blockers">
              🔗 {entity.blockedBy.length}
            </span>
          )}

          {entity.wsjfScore !== undefined && (
            <span className="entity-wsjf" title="WSJF Score">
              ⚡ {entity.wsjfScore.toFixed(1)}
            </span>
          )}
        </div>

        <div className="entity-actions">
          {entity.type === 'epic' && onView && (
            <button 
              className="entity-action-btn view"
              onClick={(e) => { e.stopPropagation(); onView(entity) }}
              title="View Epic Details & Dependencies"
            >
              👁
            </button>
          )}
          {childType && (
            <button 
              className="entity-action-btn"
              onClick={(e) => { e.stopPropagation(); onAddChild(entity.type, entity.id) }}
              title={`Add ${ENTITY_LABELS[childType]}`}
            >
              +
            </button>
          )}
          <button 
            className="entity-action-btn"
            onClick={(e) => { e.stopPropagation(); onEdit(entity) }}
            title="Edit"
          >
            ✎
          </button>
          <button 
            className="entity-action-btn danger"
            onClick={(e) => { e.stopPropagation(); onDelete(entity.type, entity.id) }}
            title="Delete"
          >
            🗑
          </button>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="entity-children">
          {children}
        </div>
      )}
    </div>
  )
}

const HierarchyTree = ({ onEdit, onAddChild }) => {
  const navigate = useNavigate()
  const { 
    getHierarchyTree, 
    moveInitiative, 
    moveEpic, 
    moveFeature,
    deleteTheme,
    deleteInitiative,
    deleteEpic,
    deleteFeature
  } = usePortfolioStore()
  
  const [activeId, setActiveId] = useState(null)
  const hierarchyData = getHierarchyTree()

  const handleView = (entity) => {
    if (entity.type === 'epic') {
      navigate(`/portfolio/epic/${entity.id}`)
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event) => {
    setActiveId(event.active.id)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveId(null)

    if (!over || active.id === over.id) return

    const draggedData = active.data.current
    const targetData = over.data.current

    if (!draggedData || !targetData) return

    const draggedType = draggedData.type
    const targetType = targetData.type
    const draggedId = draggedData.entity.id
    const targetId = targetData.entity.id

    // Validate drop: can only drop into parent type
    const validDrops = {
      initiative: 'theme',
      epic: 'initiative',
      feature: 'epic',
    }

    if (validDrops[draggedType] === targetType) {
      switch (draggedType) {
        case 'initiative':
          moveInitiative(draggedId, targetId)
          break
        case 'epic':
          moveEpic(draggedId, targetId)
          break
        case 'feature':
          moveFeature(draggedId, targetId)
          break
        default:
          break
      }
    }
  }

  const handleDelete = (type, id) => {
    switch (type) {
      case 'theme':
        deleteTheme(id)
        break
      case 'initiative':
        deleteInitiative(id)
        break
      case 'epic':
        deleteEpic(id)
        break
      case 'feature':
        deleteFeature(id)
        break
      default:
        break
    }
  }

  const renderFeature = (feature) => (
    <EntityRow
      key={`feature-${feature.id}`}
      entity={feature}
      level={3}
      onEdit={onEdit}
      onDelete={handleDelete}
      onAddChild={onAddChild}
    />
  )

  const renderEpic = (epic) => (
    <EntityRow
      key={`epic-${epic.id}`}
      entity={epic}
      level={2}
      onEdit={onEdit}
      onDelete={handleDelete}
      onAddChild={onAddChild}
      onView={handleView}
    >
      {epic.children?.map(renderFeature)}
    </EntityRow>
  )

  const renderInitiative = (initiative) => (
    <EntityRow
      key={`initiative-${initiative.id}`}
      entity={initiative}
      level={1}
      onEdit={onEdit}
      onDelete={handleDelete}
      onAddChild={onAddChild}
    >
      {initiative.children?.map(renderEpic)}
    </EntityRow>
  )

  const renderTheme = (theme) => (
    <EntityRow
      key={`theme-${theme.id}`}
      entity={theme}
      level={0}
      onEdit={onEdit}
      onDelete={handleDelete}
      onAddChild={onAddChild}
    >
      {theme.children?.map(renderInitiative)}
    </EntityRow>
  )

  if (hierarchyData.length === 0) {
    return (
      <div className="hierarchy-empty">
        <p>No themes yet. Create your first theme to get started.</p>
        <button 
          className="add-entity-btn"
          onClick={() => onAddChild(null, null)}
        >
          + Create Theme
        </button>
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="hierarchy-tree">
        {hierarchyData.map(renderTheme)}
      </div>

      <DragOverlay>
        {activeId ? (
          <div className="entity-row dragging" style={{ opacity: 0.8, boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <div className="entity-row-header">
              <span>Moving...</span>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export default HierarchyTree
