import React from 'react'
import { NavLink } from 'react-router-dom'
import './AdminSidebar.css'

const AdminSidebar = () => {
  return (
    <div className="admin-sidebar">

      <NavLink to="/admin" end className="admin-sidebar-link">
        <span>📊</span>
        <p>Dashboard</p>
      </NavLink>

      <NavLink to="/admin/add" className="admin-sidebar-link">
        <span>➕</span>
        <p>Add Food</p>
      </NavLink>

      <NavLink to="/admin/list" className="admin-sidebar-link">
        <span>📋</span>
        <p>Food List</p>
      </NavLink>

      <NavLink to="/admin/orders" className="admin-sidebar-link">
        <span>📦</span>
        <p>Orders</p>
      </NavLink>

    </div>
  )
}

export default AdminSidebar
