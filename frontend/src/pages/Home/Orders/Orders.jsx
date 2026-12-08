// import React, { useEffect, useState } from 'react'
// import './Orders.css'

// const API_URL = 'https://food-delivery-backend-a263.onrender.com/api/order'

// const Orders = () => {
//   const [orders, setOrders] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState('')

//   const fetchOrders = async () => {
//     try {
//       setLoading(true)
//       setError('')

//       const token = localStorage.getItem('token')

//       if (!token) {
//         throw new Error('Please login first')
//       }

//       const response = await fetch(`${API_URL}/list`, {
//         headers: {
//           Authorization: token
//         }
//       })

//       const data = await response.json()

//       if (!response.ok || !data.success) {
//         throw new Error(data.message || 'Unable to fetch orders')
//       }

//       setOrders(data.data || [])
//     } catch (err) {
//       setError(err.message)
//     } finally {
//       setLoading(false)
//     }
//   }

//   useEffect(() => {
//     fetchOrders()
//   }, [])

//   const updateStatus = async (orderId, status) => {
//     try {
//       const token = localStorage.getItem('token')

//       const response = await fetch(
//         `${API_URL}/status/${orderId}`,
//         {
//           method: 'PATCH',
//           headers: {
//             'Content-Type': 'application/json',
//             Authorization: token
//           },
//           body: JSON.stringify({ status })
//         }
//       )

//       const data = await response.json()

//       if (!response.ok || !data.success) {
//         throw new Error(data.message || 'Status update failed')
//       }

//       setOrders(previousOrders =>
//         previousOrders.map(order =>
//           order._id === orderId
//             ? { ...order, status: data.data.status }
//             : order
//         )
//       )

//       alert('Order status updated successfully')
//     } catch (err) {
//       alert(err.message)
//     }
//   }

//   if (loading) {
//     return <p className="orders-loading">Loading orders...</p>
//   }

//   return (
//     <div className="admin-orders">

//       <div className="orders-header">
//         <div>
//           <h2>Manage Orders</h2>
//           <p>Total Orders: {orders.length}</p>
//         </div>

//         <button onClick={fetchOrders}>Refresh Orders</button>
//       </div>

//       {error && <p className="order-error">{error}</p>}

//       {!error && orders.length === 0 && (
//         <p className="no-orders">No orders found.</p>
//       )}

//       {orders.map(order => {
//         const address = order.address || {}

//         return (
//           <div className="admin-order-card" key={order._id}>

//             <div className="order-top">
//               <h3>Order ID: {order._id}</h3>
//               <span>{order.status || 'Food Processing'}</span>
//             </div>

//             <div className="order-customer">
//               <h4>Customer Details</h4>

//               <p>
//                 <strong>Name:</strong>{' '}
//                 {address.firstName} {address.lastName}
//               </p>

//               <p>
//                 <strong>Email:</strong> {address.email}
//               </p>

//               <p>
//                 <strong>Phone:</strong> {address.phone}
//               </p>

//               <p>
//                 <strong>Address:</strong>{' '}
//                 {address.street}, {address.city}, {address.state},
//                 {address.zipcode}, {address.country}
//               </p>
//             </div>

//             <div className="order-items">
//               <h4>Ordered Items</h4>

//               {order.items?.map((item, index) => (
//                 <p key={index}>
//                   {item.name || item.title || 'Food Item'}
//                   {' × '}
//                   {item.quantity}
//                 </p>
//               ))}
//             </div>

//             <div className="order-payment">
//               <p>
//                 <strong>Amount:</strong> ₹{order.amount}
//               </p>

//               <p>
//                 <strong>Payment:</strong>{' '}
//                 {order.payment ? 'Paid' : 'Pending'}
//               </p>

//               <p>
//                 <strong>Order Date:</strong>{' '}
//                 {order.createdAt
//                   ? new Date(order.createdAt).toLocaleString()
//                   : 'N/A'}
//               </p>
//             </div>

//             <div className="order-status-control">
//               <label>Update Order Status</label>

//               <select
//                 value={order.status || 'Food Processing'}
//                 onChange={e =>
//                   updateStatus(order._id, e.target.value)
//                 }
//               >
//                 <option value="Food Processing">
//                   Food Processing
//                 </option>

//                 <option value="Out for Delivery">
//                   Out for Delivery
//                 </option>

//                 <option value="Delivered">
//                   Delivered
//                 </option>
//               </select>
//             </div>

//           </div>
//         )
//       })}

//     </div>
//   )
// }

// export default Orders


import React, { useEffect, useState } from 'react'
import './Orders.css'

const API_URL = 'https://food-delivery-backend-a263.onrender.com/api/order'

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [updatingOrder, setUpdatingOrder] = useState('')

  // Fetch all orders
  const fetchOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const token = localStorage.getItem('token')

      if (!token) {
        throw new Error('Please login first')
      }

      const response = await fetch(`${API_URL}/list`, {
        headers: {
          Authorization: token
        }
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to fetch orders')
      }

      setOrders(data.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  // Update order status
  const updateStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem('token')

      if (!token) {
        throw new Error('Please login first')
      }

      setUpdatingOrder(orderId)

      const response = await fetch(
        `${API_URL}/status/${orderId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token
          },
          body: JSON.stringify({ status })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Status update failed')
      }

      setOrders(previousOrders =>
        previousOrders.map(order =>
          order._id === orderId
            ? { ...order, status: data.data.status }
            : order
        )
      )

      alert('Order status updated successfully')
    } catch (err) {
      alert(err.message)
    } finally {
      setUpdatingOrder('')
    }
  }

  if (loading) {
    return <p className="orders-loading">Loading orders...</p>
  }

  return (
    <div className="admin-orders">

      {/* Header */}
      <div className="orders-header">
        <div>
          <h2>Manage Orders</h2>
          <p>Total Orders: {orders.length}</p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
        >
          {refreshing ? 'Refreshing...' : 'Refresh Orders'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <p className="order-error">{error}</p>
      )}

      {/* Empty Orders */}
      {!error && orders.length === 0 && (
        <p className="no-orders">No orders found.</p>
      )}

      {/* Orders List */}
      {orders.map(order => {
        const address = order.address || {}

        return (
          <div className="admin-order-card" key={order._id}>

            {/* Order Header */}
            <div className="order-top">
              <h3>Order ID: {order._id}</h3>

              <span>
                {order.status || 'Food Processing'}
              </span>
            </div>

            {/* Customer Details */}
            <div className="order-customer">
              <h4>Customer Details</h4>

              <p>
                <strong>Name:</strong>{' '}
                {address.firstName || ''} {address.lastName || ''}
              </p>

              <p>
                <strong>Email:</strong>{' '}
                {address.email || 'N/A'}
              </p>

              <p>
                <strong>Phone:</strong>{' '}
                {address.phone || 'N/A'}
              </p>

              <p>
                <strong>Address:</strong>{' '}
                {[
                  address.street,
                  address.city,
                  address.state,
                  address.zipcode,
                  address.country
                ].filter(Boolean).join(', ') || 'N/A'}
              </p>
            </div>

            {/* Ordered Items */}
            <div className="order-items">
              <h4>Ordered Items</h4>

              {order.items?.map((item, index) => (
                <p key={index}>
                  {item.name || item.title || 'Food Item'}
                  {' × '}
                  {item.quantity || 1}
                </p>
              ))}
            </div>

            {/* Payment Details */}
            <div className="order-payment">
              <p>
                <strong>Amount:</strong> ₹{order.amount}
              </p>

              <p>
                <strong>Payment:</strong>{' '}
                {order.payment ? 'Paid' : 'Pending'}
              </p>

              <p>
                <strong>Order Date:</strong>{' '}
                {order.createdAt
                  ? new Date(order.createdAt).toLocaleString()
                  : 'N/A'}
              </p>
            </div>

            {/* Update Status */}
            <div className="order-status-control">
              <label>Update Order Status</label>

              <select
                value={order.status || 'Food Processing'}
                disabled={updatingOrder === order._id}
                onChange={e =>
                  updateStatus(order._id, e.target.value)
                }
              >
                <option value="Food Processing">
                  Food Processing
                </option>

                <option value="Out for Delivery">
                  Out for Delivery
                </option>

                <option value="Delivered">
                  Delivered
                </option>
              </select>

              {updatingOrder === order._id && (
                <small>Updating status...</small>
              )}
            </div>

          </div>
        )
      })}

    </div>
  )
}

export default Orders
