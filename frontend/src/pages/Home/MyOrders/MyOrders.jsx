// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import "./MyOrders.css";

// const MyOrders = () => {
//   const navigate = useNavigate();

//   const [orders, setOrders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Fetch logged-in user's orders
//   const fetchOrders = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       // Get login token from localStorage
//       const token = localStorage.getItem("token");

//       if (!token) {
//         setError("Please login to view your orders");
//         return;
//       }

//       const response = await fetch(
//         "https://food-delivery-backend-a263.onrender.com/api/order/my-orders",
//         {
//           method: "GET",
//           headers: {
//             Authorization: token
//           }
//         }
//       );

//       const data = await response.json();

//       if (response.ok && data.success) {
//         setOrders(data.data || []);
//       } else {
//         setError(data.message || "Failed to fetch orders");
//       }

//     } catch (error) {
//       console.error("Error fetching orders:", error);
//       setError("Unable to load orders. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchOrders();
//   }, []);

//   // Loading
//   if (loading) {
//     return (
//       <h2 className="my-orders-message">
//         Loading your orders...
//       </h2>
//     );
//   }

//   // Error
//   if (error) {
//     return (
//       <div className="my-orders">
//         <h2 className="my-orders-message">
//           {error}
//         </h2>

//         <button
//           className="remove-order-btn"
//           onClick={fetchOrders}
//         >
//           Try Again
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="my-orders">
//       <h1>My Orders</h1>

//       {orders.length === 0 ? (
//         <p className="my-orders-message">
//           No orders found.
//         </p>
//       ) : (
//         <div className="my-orders-list">
//           {orders.map((order) => (
//             <div
//               className="my-order-card"
//               key={order._id}
//             >
//               <div className="my-order-header">
//                 <p>
//                   <strong>Order ID:</strong>{" "}
//                   {order._id}
//                 </p>

//                 <span className="order-status">
//                   {order.status}
//                 </span>
//               </div>

//               <div className="my-order-items">
//                 {order.items.map((item, index) => (
//                   <p key={item._id || index}>
//                     {item.name} × {item.quantity}
//                   </p>
//                 ))}
//               </div>

//               <div className="my-order-footer">
//                 <p>
//                   <strong>Total:</strong> ₹{order.amount}
//                 </p>

//                 <p>
//                   <strong>Date:</strong>{" "}
//                   {order.createdAt
//                     ? new Date(
//                         order.createdAt
//                       ).toLocaleDateString("en-IN")
//                     : "N/A"}
//                 </p>
//               </div>

//               {/* View Details Button */}
//               <button
//                 className="view-details-btn"
//                 onClick={() =>
//                   navigate(`/order-details/${order._id}`)
//                 }
//               >
//                 View Details
//               </button>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default MyOrders;






import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MyOrders.css";

const API_URL = "https://food-delivery-backend-a263.onrender.com";
const IMAGE_URL = `${API_URL}/images`;

const MyOrders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch logged-in user's orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login to view your orders");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/order/my-orders`,
        {
          method: "GET",
          headers: {
            Authorization: token
          }
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setOrders(data.data || []);
      } else {
        setError(data.message || "Failed to fetch orders");
      }

    } catch (error) {
      console.error("Error fetching orders:", error);
      setError("Unable to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Loading
  if (loading) {
    return (
      <h2 className="my-orders-message">
        Loading your orders...
      </h2>
    );
  }

  // Error
  if (error) {
    return (
      <div className="my-orders">
        <h2 className="my-orders-message">
          {error}
        </h2>

        <button
          className="remove-order-btn"
          onClick={fetchOrders}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="my-orders">
      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <p className="my-orders-message">
          No orders found.
        </p>
      ) : (
        <div className="my-orders-list">
          {orders.map((order) => (
            <div
              className="my-order-card"
              key={order._id}
            >
              <div className="my-order-header">
                <p>
                  <strong>Order ID:</strong>{" "}
                  {order._id}
                </p>

                <span className="order-status">
                  {order.status}
                </span>
              </div>

              {/* Food Items with Images */}
              <div className="my-order-items">
                {order.items.map((item, index) => (
                  <div
                    className="my-order-food-item"
                    key={item._id || index}
                  >
                    <div className="my-order-food-info">

                      {item.image && (
                        <img
                          src={`${IMAGE_URL}/${encodeURIComponent(
                            item.image.split("/").pop()
                          )}`}
                          alt={item.name}
                          className="my-order-food-image"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}

                      <div className="my-order-food-details">
                        <p>
                          {item.name} × {item.quantity}
                        </p>

                        <span>
                          ₹{item.price}
                        </span>
                      </div>

                    </div>
                  </div>
                ))}
              </div>

              <div className="my-order-footer">
                <p>
                  <strong>Total:</strong> ₹{order.amount}
                </p>

                <p>
                  <strong>Date:</strong>{" "}
                  {order.createdAt
                    ? new Date(
                        order.createdAt
                      ).toLocaleDateString("en-IN")
                    : "N/A"}
                </p>
              </div>

              {/* View Details Button */}
              <button
                className="view-details-btn"
                onClick={() =>
                  navigate(`/order-details/${order._id}`)
                }
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
