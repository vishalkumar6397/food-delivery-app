
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./OrderSuccess.css";

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const order = location.state;

  if (!order) {
    return (
      <div className="order-success">
        <h2>No order details found</h2>
        <button onClick={() => navigate("/")}>
          Go Home
        </button>
      </div>
    );
  }

  return (
    <div className="order-success">
      <div className="success-icon">✓</div>

      <h1>Order Placed Successfully!</h1>
      <p>Thank you for your order.</p>

      <div className="order-details">
        <h3>Order Details</h3>

        <p>
          <strong>Order ID:</strong> {order.orderId}
        </p>

        <p>
          <strong>Total Amount:</strong> ₹{order.amount}
        </p>

        <h3>Ordered Items</h3>

        {order.items?.map((item) => (
          <p key={item._id}>
            {item.name} × {item.quantity}
          </p>
        ))}

        <h3>Delivery Address</h3>

        <p>
          {order.address?.firstName}{" "}
          {order.address?.lastName}
        </p>

        <p>{order.address?.street}</p>
        <p>
          {order.address?.city},{" "}
          {order.address?.state}
        </p>
        <p>{order.address?.zipcode}</p>
        <p>{order.address?.phone}</p>
      </div>

      <button onClick={() => navigate("/")}>
        Continue Shopping
      </button>
    </div>
  );
};

export default OrderSuccess;
