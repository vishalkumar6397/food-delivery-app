// import React, { useEffect, useState } from "react";
// import AdminSidebar from "../../../Components/AdminSidebar/AdminSidebar";
// import "./Admin.css";

// const Admin = () => {
//   const [stats, setStats] = useState({
//     totalOrders: 0,
//     totalFoodItems: 0,
//     totalRevenue: 0
//   });

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const fetchDashboardStats = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const token = localStorage.getItem("token");

//       if (!token) {
//         throw new Error("Please login first");
//       }

//       const [ordersResponse, foodResponse] = await Promise.all([
//         fetch("https://food-delivery-backend-a263.onrender.com/api/order/list", {
//           headers: {
//             Authorization: token
//           }
//         }),

//         fetch("https://food-delivery-backend-a263.onrender.com/api/food/list")
//       ]);

//       if (!ordersResponse.ok || !foodResponse.ok) {
//         throw new Error("Failed to fetch dashboard data");
//       }

//       const ordersData = await ordersResponse.json();
//       const foodData = await foodResponse.json();

//       if (!ordersData.success || !foodData.success) {
//         throw new Error("Unable to load dashboard statistics");
//       }

//       const orders = ordersData.data || [];
//       const foods = foodData.data || [];

//       const totalRevenue = orders.reduce(
//         (total, order) => total + Number(order.amount || 0),
//         0
//       );

//       setStats({
//         totalOrders: orders.length,
//         totalFoodItems: foods.length,
//         totalRevenue
//       });

//     } catch (err) {
//       console.error("Dashboard error:", err);
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchDashboardStats();
//   }, []);

//   return (
//     <div className="admin-layout">

//       <AdminSidebar />

//       <div className="admin-content">

//         <div className="admin-header">
//           <h1>Admin Dashboard</h1>
//           <p>Welcome to Tomato Admin Panel</p>
//         </div>

//         {error && (
//           <p className="admin-error">{error}</p>
//         )}

//         <div className="admin-dashboard">

//           <div className="admin-card">
//             <h3>Total Orders</h3>
//             <p>
//               {loading ? "Loading..." : stats.totalOrders}
//             </p>
//           </div>

//           <div className="admin-card">
//             <h3>Total Food Items</h3>
//             <p>
//               {loading ? "Loading..." : stats.totalFoodItems}
//             </p>
//           </div>

//           <div className="admin-card">
//             <h3>Total Revenue</h3>
//             <p>
//               {loading
//                 ? "Loading..."
//                 : `₹${stats.totalRevenue}`}
//             </p>
//           </div>

//         </div>

//       </div>

//     </div>
//   );
// };

// export default Admin;


import React, { useEffect, useState } from "react";
import AdminSidebar from "../../../Components/AdminSidebar/AdminSidebar";
import "./Admin.css";

const Admin = () => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalFoodItems: 0,
    totalRevenue: 0,
    deliveredOrders: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login first");
      }

      const [ordersResponse, foodResponse] = await Promise.all([
        fetch("https://food-delivery-backend-a263.onrender.com/api/order/list", {
          headers: { Authorization: token }
        }),
        fetch("https://food-delivery-backend-a263.onrender.com/api/food/list")
      ]);

      if (!ordersResponse.ok || !foodResponse.ok) {
        throw new Error("Failed to fetch dashboard data");
      }

      const ordersData = await ordersResponse.json();
      const foodData = await foodResponse.json();

      if (!ordersData.success || !foodData.success) {
        throw new Error("Unable to load dashboard data");
      }

      const allOrders = ordersData.data || [];
      const allFoods = foodData.data || [];

      const revenue = allOrders.reduce(
        (total, order) => total + Number(order.amount || 0),
        0
      );

      setOrders(allOrders);

      setStats({
        totalOrders: allOrders.length,
        totalFoodItems: allFoods.length,
        totalRevenue: revenue,
        deliveredOrders: allOrders.filter(
          order => order.status === "Delivered"
        ).length
      });

    } catch (err) {
      console.error("Dashboard error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  // Last 7 days sales data
  const weeklySales = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const sales = orders
      .filter(order => {
        const orderDate = new Date(order.createdAt);
        return orderDate >= date && orderDate < nextDate;
      })
      .reduce((total, order) => total + Number(order.amount || 0), 0);

    return {
      day: date.toLocaleDateString("en-IN", { weekday: "short" }),
      sales
    };
  });

  const maxSales = Math.max(...weeklySales.map(item => item.sales), 1);

  const processingOrders = orders.filter(
    order => order.status === "Food Processing"
  ).length;

  const outForDelivery = orders.filter(
    order => order.status === "Out for Delivery"
  ).length;

  const deliveredOrders = stats.deliveredOrders;

  const getCustomerName = (order) => {
    const address = order.address || {};

    return `${address.firstName || ""} ${address.lastName || ""}`.trim()
      || "Customer";
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-content">

        <header className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome back, Admin! Manage your food delivery business.</p>
          </div>

          <button className="admin-refresh" onClick={fetchDashboardStats}>
            ↻ Refresh
          </button>
        </header>

        {error && <p className="admin-error">{error}</p>}

        {/* Statistics */}
        <section className="admin-dashboard">

          <div className="admin-card card-red">
            <div className="card-icon">🛒</div>
            <div>
              <h3>Total Orders</h3>
              <p>{loading ? "..." : stats.totalOrders}</p>
            </div>
          </div>

          <div className="admin-card card-green">
            <div className="card-icon">₹</div>
            <div>
              <h3>Total Revenue</h3>
              <p>
                {loading ? "..." : `₹${stats.totalRevenue.toLocaleString("en-IN")}`}
              </p>
            </div>
          </div>

          <div className="admin-card card-orange">
            <div className="card-icon">🍽️</div>
            <div>
              <h3>Food Items</h3>
              <p>{loading ? "..." : stats.totalFoodItems}</p>
            </div>
          </div>

          <div className="admin-card card-purple">
            <div className="card-icon">📦</div>
            <div>
              <h3>Delivered Orders</h3>
              <p>{loading ? "..." : stats.deliveredOrders}</p>
            </div>
          </div>

        </section>

        {/* Charts */}
        <section className="admin-charts">

          <div className="admin-panel sales-panel">
            <div className="panel-heading">
              <h2>📈 Sales Overview</h2>
              <span>Last 7 Days</span>
            </div>

            <div className="sales-chart">
              {weeklySales.map((item, index) => (
                <div className="sales-column" key={index}>
                  <div className="sales-bar-wrapper">
                    <div
                      className="sales-bar"
                      style={{
                        height: `${(item.sales / maxSales) * 100}%`
                      }}
                      title={`₹${item.sales}`}
                    />
                  </div>
                  <span>{item.day}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel status-panel">
            <h2>🍴 Order Status</h2>

            <div className="status-item">
              <span className="status-dot processing-dot"></span>
              <div>
                <strong>{processingOrders}</strong>
                <p>Food Processing</p>
              </div>
            </div>

            <div className="status-item">
              <span className="status-dot delivery-dot"></span>
              <div>
                <strong>{outForDelivery}</strong>
                <p>Out for Delivery</p>
              </div>
            </div>

            <div className="status-item">
              <span className="status-dot delivered-dot"></span>
              <div>
                <strong>{deliveredOrders}</strong>
                <p>Delivered</p>
              </div>
            </div>
          </div>

        </section>

        {/* Recent Orders */}
        <section className="admin-bottom">

          <div className="admin-panel recent-orders">
            <div className="panel-heading">
              <h2>📋 Recent Orders</h2>
              <span>{orders.length} Orders</span>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5">Loading orders...</td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan="5">No orders found</td>
                    </tr>
                  ) : (
                    [...orders].reverse().slice(0, 5).map(order => (
                      <tr key={order._id}>
                        <td>#{order._id.slice(-6).toUpperCase()}</td>
                        <td>{getCustomerName(order)}</td>
                        <td>₹{order.amount}</td>
                        <td>
                          <span className="payment-badge">
                            {order.paymentMethod || "COD"}
                          </span>
                        </td>
                        <td>
                          <span className={`order-status ${
                            order.status === "Delivered"
                              ? "status-delivered"
                              : order.status === "Out for Delivery"
                              ? "status-out"
                              : "status-processing"
                          }`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="admin-panel quick-actions">
            <h2>⚡ Quick Actions</h2>

            <div className="quick-action-grid">
              <button onClick={() => window.location.href = "/admin/add"}>
                <span>＋</span>
                Add Food
              </button>

              <button onClick={() => window.location.href = "/admin/list"}>
                <span>☷</span>
                Manage Food
              </button>

              <button onClick={() => window.location.href = "/admin/orders"}>
                <span>📋</span>
                Manage Orders
              </button>
            </div>
          </div>

        </section>

      </main>
    </div>
  );
};

export default Admin;
