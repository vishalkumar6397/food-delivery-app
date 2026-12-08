import React, { useState } from 'react'
import Navbar from './Components/Navbar/Navbar'
import { Route, Routes } from 'react-router-dom'

import Home from './pages/Home/Home'
import Cart from './pages/Home/Cart/Cart'
import PlaceOrder from './pages/Home/PlaceOrder/PlaceOrder'
import OrderSuccess from './pages/Home/OrderSuccess/OrderSuccess'
import MyOrders from './pages/Home/MyOrders/MyOrders'
import Profile from './pages/Home/Profile/Profile.jsx'
import OrderDetails from './pages/Home/OrderDetails/OrderDetails'

import Admin from './pages/Home/Admin/Admin'
import Add from './pages/Home/Admin/Add'
import List from './pages/Home/Admin/List'
import Orders from './pages/Home/Orders/Orders'

import './App.css'
import Footer from './Components/Footer/Footer'
import LoginPopup from './Components/LoginPopup/LoginPopup'
import Addresses from './pages/Home/Addresses/Addresses'
const App = () => {
  const [showLogin, setShowLogin] = useState(false)

  return (
    <>
      {showLogin && (
        <LoginPopup setShowLogin={setShowLogin} />
      )}

      <div className="app">
        <Navbar setShowLogin={setShowLogin} />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/Cart" element={<Cart />} />
          <Route path="/PlaceOrder" element={<PlaceOrder />} />
          <Route path="/order" element={<PlaceOrder />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/addresses" element={<Addresses />} />

          <Route
            path="/order-details/:orderId"
            element={<OrderDetails />}
          />

          {/* Admin Routes */}
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/add" element={<Add />} />
          <Route path="/admin/list" element={<List />} />
          <Route path="/admin/orders" element={<Orders />} />

        </Routes>

        <Footer />
      </div>
    </>
  )
}

export default App
