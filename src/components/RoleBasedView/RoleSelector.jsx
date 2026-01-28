import React from 'react'
import useAuthStore, { ROLES } from '../../store/useAuthStore'
import './RoleBasedView.css'

const RoleSelector = ({ compact = false }) => {
  const { getUserRole, setUserRole } = useAuthStore()
  const currentRole = getUserRole()

  const handleRoleChange = (e) => {
    setUserRole(e.target.value)
  }

  if (compact) {
    return (
      <select 
        value={currentRole} 
        onChange={handleRoleChange}
        style={{
          padding: '6px 10px',
          borderRadius: 8,
          border: '1px solid rgba(148, 163, 184, 0.3)',
          fontSize: 12,
          fontWeight: 600,
          cursor: 'pointer',
          background: 'transparent',
        }}
      >
        <option value={ROLES.EXEC}>Exec</option>
        <option value={ROLES.PRODUCT}>Product</option>
        <option value={ROLES.DELIVERY}>Delivery</option>
      </select>
    )
  }

  return (
    <div className="role-selector">
      <label>View as:</label>
      <select value={currentRole} onChange={handleRoleChange}>
        <option value={ROLES.EXEC}>Executive</option>
        <option value={ROLES.PRODUCT}>Product</option>
        <option value={ROLES.DELIVERY}>Delivery</option>
      </select>
    </div>
  )
}

export default RoleSelector
