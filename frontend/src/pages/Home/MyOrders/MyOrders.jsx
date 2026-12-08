import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MyOrders.css";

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

      // Get login token from localStorage
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login to view your orders");
        return;
      }

      const response = await fetch(
        "https://food-delivery-backend-a263.onrender.com/api/order/my-orders",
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

              <div className="my-order-items">
                {order.items.map((item, index) => (
                  <p key={item._id || index}>
                    {item.name} × {item.quantity}
                  </p>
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


// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import "./MyOrders.css";

// const MyOrders = () => {
//     const navigate = useNavigate();

//     const [orders, setOrders] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState("");

//     // Review states
//     const [activeReviewFoodId, setActiveReviewFoodId] = useState(null);
//     const [selectedRating, setSelectedRating] = useState(0);
//     const [comment, setComment] = useState("");
//     const [submitting, setSubmitting] = useState(false);
//     const [reviewMessage, setReviewMessage] = useState("");
//     const [reviewedFoodIds, setReviewedFoodIds] = useState([]);

//     // Fetch logged-in user's orders
//     const fetchOrders = async () => {
//         try {
//             setLoading(true);
//             setError("");

//             const token = localStorage.getItem("token");

//             if (!token) {
//                 setError("Please login to view your orders");
//                 return;
//             }

//             const response = await fetch(
//                 "https://food-delivery-backend-a263.onrender.com/api/order/my-orders",
//                 {
//                     method: "GET",
//                     headers: {
//                         Authorization: token
//                     }
//                 }
//             );

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 setOrders(data.data || []);
//             } else {
//                 setError(data.message || "Failed to fetch orders");
//             }

//         } catch (error) {
//             console.error("Error fetching orders:", error);
//             setError("Unable to load orders. Please try again.");
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchOrders();
//     }, []);

//     // Open review form
//     const openReviewForm = (foodId) => {
//         setActiveReviewFoodId(foodId);
//         setSelectedRating(0);
//         setComment("");
//         setReviewMessage("");
//     };

//     // Submit food review
//     const handleReviewSubmit = async (event, foodId) => {
//         event.preventDefault();

//         if (!selectedRating) {
//             setReviewMessage("Please select a star rating.");
//             return;
//         }

//         if (!comment.trim()) {
//             setReviewMessage("Please write your review.");
//             return;
//         }

//         const token = localStorage.getItem("token");

//         if (!token) {
//             setReviewMessage("Please login first.");
//             return;
//         }

//         try {
//             setSubmitting(true);
//             setReviewMessage("");

//             const response = await fetch(
//                 "https://food-delivery-backend-a263.onrender.com/api/review/add",
//                 {
//                     method: "POST",
//                     headers: {
//                         "Content-Type": "application/json",
//                         Authorization: token
//                     },
//                     body: JSON.stringify({
//                         foodId,
//                         rating: selectedRating,
//                         comment: comment.trim()
//                     })
//                 }
//             );

//             const data = await response.json();

//             if (!response.ok || !data.success) {
//                 throw new Error(
//                     data.message || "Unable to submit review"
//                 );
//             }

//             setReviewedFoodIds((prev) => [
//                 ...prev,
//                 foodId
//             ]);

//             setReviewMessage("Review submitted successfully!");

//             setActiveReviewFoodId(null);
//             setSelectedRating(0);
//             setComment("");

//         } catch (error) {
//             setReviewMessage(error.message);
//         } finally {
//             setSubmitting(false);
//         }
//     };

//     // Loading
//     if (loading) {
//         return (
//             <h2 className="my-orders-message">
//                 Loading your orders...
//             </h2>
//         );
//     }

//     // Error
//     if (error) {
//         return (
//             <div className="my-orders">
//                 <h2 className="my-orders-message">
//                     {error}
//                 </h2>

//                 <button
//                     className="remove-order-btn"
//                     onClick={fetchOrders}
//                 >
//                     Try Again
//                 </button>
//             </div>
//         );
//     }

//     return (
//         <div className="my-orders">
//             <h1>My Orders</h1>

//             {orders.length === 0 ? (
//                 <p className="my-orders-message">
//                     No orders found.
//                 </p>
//             ) : (
//                 <div className="my-orders-list">

//                     {orders.map((order) => (
//                         <div
//                             className="my-order-card"
//                             key={order._id}
//                         >

//                             {/* Order Header */}
//                             <div className="my-order-header">
//                                 <p>
//                                     <strong>Order ID:</strong>{" "}
//                                     {order._id}
//                                 </p>

//                                 <span className="order-status">
//                                     {order.status}
//                                 </span>
//                             </div>

//                             {/* Order Items */}
//                             <div className="my-order-items">

//                                 {order.items.map((item, index) => {

//                                     const foodId = String(
//                                         item.foodId || ""
//                                     );

//                                     const isValidFoodId =
//                                         /^[a-fA-F0-9]{24}$/.test(foodId);

//                                     const isDelivered =
//                                         order.status === "Delivered";

//                                     const isReviewed =
//                                         reviewedFoodIds.includes(foodId);

//                                     return (
//                                         <div
//                                             className="my-order-food-item"
//                                             key={item._id || index}
//                                         >

//                                             <p>
//                                                 {item.name} × {item.quantity}
//                                             </p>

//                                             {/* Review Button */}
//                                             {isDelivered && isValidFoodId && (
//                                                 <div className="order-review-section">

//                                                     {isReviewed ? (
//                                                         <p className="review-submitted">
//                                                             ✓ Review Submitted
//                                                         </p>
//                                                     ) : (
//                                                         <button
//                                                             className="write-review-btn"
//                                                             onClick={() =>
//                                                                 openReviewForm(foodId)
//                                                             }
//                                                         >
//                                                             {activeReviewFoodId === foodId
//                                                                 ? "Close Review"
//                                                                 : "Write a Review"}
//                                                         </button>
//                                                     )}

//                                                     {/* Review Form */}
//                                                     {activeReviewFoodId === foodId && !isReviewed && (
//                                                         <form
//                                                             className="food-review-form"
//                                                             onSubmit={(event) =>
//                                                                 handleReviewSubmit(
//                                                                     event,
//                                                                     foodId
//                                                                 )
//                                                             }
//                                                         >

//                                                             <p className="review-form-title">
//                                                                 Rate {item.name}
//                                                             </p>

//                                                             <div className="review-stars">
//                                                                 {[1, 2, 3, 4, 5].map((star) => (
//                                                                     <button
//                                                                         key={star}
//                                                                         type="button"
//                                                                         className={
//                                                                             star <= selectedRating
//                                                                                 ? "review-star active"
//                                                                                 : "review-star"
//                                                                         }
//                                                                         onClick={() =>
//                                                                             setSelectedRating(star)
//                                                                         }
//                                                                     >
//                                                                         ★
//                                                                     </button>
//                                                                 ))}
//                                                             </div>

//                                                             <textarea
//                                                                 value={comment}
//                                                                 onChange={(event) =>
//                                                                     setComment(event.target.value)
//                                                                 }
//                                                                 placeholder="Write your experience..."
//                                                                 maxLength={500}
//                                                                 rows={3}
//                                                                 required
//                                                             />

//                                                             <button
//                                                                 type="submit"
//                                                                 className="submit-review-btn"
//                                                                 disabled={submitting}
//                                                             >
//                                                                 {submitting
//                                                                     ? "Submitting..."
//                                                                     : "Submit Review"}
//                                                             </button>

//                                                             {reviewMessage && (
//                                                                 <p className="review-message">
//                                                                     {reviewMessage}
//                                                                 </p>
//                                                             )}

//                                                         </form>
//                                                     )}

//                                                 </div>
//                                             )}

//                                             {!isDelivered && (
//                                                 <p className="review-after-delivery">
//                                                     Review available after delivery
//                                                 </p>
//                                             )}

//                                         </div>
//                                     );
//                                 })}

//                             </div>

//                             {/* Order Footer */}
//                             <div className="my-order-footer">
//                                 <p>
//                                     <strong>Total:</strong> ₹{order.amount}
//                                 </p>

//                                 <p>
//                                     <strong>Date:</strong>{" "}
//                                     {order.createdAt
//                                         ? new Date(
//                                             order.createdAt
//                                         ).toLocaleDateString("en-IN")
//                                         : "N/A"}
//                                 </p>
//                             </div>

//                             {/* View Details */}
//                             <button
//                                 className="view-details-btn"
//                                 onClick={() =>
//                                     navigate(`/order-details/${order._id}`)
//                                 }
//                             >
//                                 View Details
//                             </button>

//                         </div>
//                     ))}

//                 </div>
//             )}
//         </div>
//     );
// };

// export default MyOrders;
