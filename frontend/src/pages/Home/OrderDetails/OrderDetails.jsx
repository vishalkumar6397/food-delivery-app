import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./OrderDetails.css";

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please login first");
          return;
        }

        const response = await fetch(
          `https://food-delivery-backend-a263.onrender.com/api/order/details/${orderId}`,
          {
            method: "GET",
            headers: {
              Authorization: token
            }
          }
        );

        const data = await response.json();

        if (response.ok && data.success) {
          setOrder(data.data);
        } else {
          setError(data.message || "Order details not found");
        }
      } catch (error) {
        console.error("Order details error:", error);
        setError("Unable to load order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  if (loading) {
    return (
      <h2 className="order-details-message">
        Loading order details...
      </h2>
    );
  }

  if (error) {
    return (
      <div className="order-details-message">
        <h2>{error}</h2>

        <button onClick={() => navigate("/my-orders")}>
          Back to My Orders
        </button>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const address = order.address || {};

  const paymentMethod =
    order.paymentMethod === "COD"
      ? "Cash on Delivery"
      : order.paymentMethod === "Online"
      ? "Online Payment"
      : order.paymentMethod || "N/A";

  const paymentStatus =
    order.paymentStatus ||
    (order.payment ? "Paid" : "Pending");

  return (
    <div className="order-details">
      <h1>Order Details</h1>

      <div className="order-details-card">

        {/* Order Information */}
        <div className="order-details-header">
          <h3>Order Information</h3>

          <span className="order-details-status">
            {order.status}
          </span>
        </div>

        <p>
          <strong>Order ID:</strong> {order._id}
        </p>

        <p>
          <strong>Order Date:</strong>{" "}
          {order.createdAt
            ? new Date(order.createdAt).toLocaleDateString("en-IN")
            : "N/A"}
        </p>

        <hr />

        {/* Ordered Items */}
        <h3>Ordered Items</h3>

        {order.items?.map((item, index) => (
          <div
            className="order-details-item"
            key={item._id || index}
          >
            <p>
              {item.name} × {item.quantity}
            </p>

            <p>
              ₹{item.price * item.quantity}
            </p>
          </div>
        ))}

        <hr />

        {/* Total Amount */}
        <div className="order-details-total">
          <strong>Total Amount</strong>
          <strong>₹{order.amount}</strong>
        </div>

        <hr />

        {/* Payment Information */}
        <h3>Payment Information</h3>

        <div className="order-payment-info">
          <p>
            <strong>Payment Method:</strong> {paymentMethod}
          </p>

          <p>
            <strong>Payment Status:</strong>{" "}
            <span
              className={`payment-status ${
                paymentStatus.toLowerCase()
              }`}
            >
              {paymentStatus}
            </span>
          </p>
        </div>

        <hr />

        {/* Delivery Address */}
        <h3>Delivery Address</h3>

        <p>
          {address.firstName} {address.lastName}
        </p>

        <p>{address.street}</p>

        <p>
          {address.city}, {address.state}
        </p>

        <p>
          {address.zipcode}, {address.country}
        </p>

        <p>
          <strong>Email:</strong> {address.email}
        </p>

        <p>
          <strong>Phone:</strong> {address.phone}
        </p>

      </div>

      <button
        className="order-details-back-btn"
        onClick={() => navigate("/my-orders")}
      >
        Back to My Orders
      </button>
    </div>
  );
};

export default OrderDetails;
