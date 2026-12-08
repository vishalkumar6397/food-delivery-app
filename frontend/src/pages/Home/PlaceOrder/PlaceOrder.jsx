import React, { useContext, useState } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../../../context/StoreContext";
import { useNavigate } from "react-router-dom";

// Load Razorpay Checkout Script
const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const PlaceOrder = () => {
  const {
    getTotalCartAmount,
    food_list,
    cartItems,
    setCartItems
  } = useContext(StoreContext);

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const subtotal = getTotalCartAmount();
  const deliveryFee = subtotal === 0 ? 0 : 2;
  const total = subtotal + deliveryFee;

  // Common function after successful order
  const completeOrder = (orderData) => {
    setCartItems({});

    navigate("/order-success", {
      state: orderData
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (subtotal <= 0) {
      alert("Your cart is empty!");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first");
      return;
    }

    const formData = new FormData(event.target);

    const address = {
      firstName: formData.get("firstName")?.trim(),
      lastName: formData.get("lastName")?.trim(),
      email: formData.get("email")?.trim(),
      street: formData.get("street")?.trim(),
      city: formData.get("city")?.trim(),
      state: formData.get("state")?.trim(),
      zipcode: formData.get("zipcode")?.trim(),
      country: formData.get("country")?.trim(),
      phone: formData.get("phone")?.trim()
    };

    const items = food_list
      .filter((item) => Number(cartItems[item._id]) > 0)
      .map((item) => ({
        foodId: String(item._id),
        name: item.name,
        price: Number(item.price),
        quantity: Number(cartItems[item._id]),
        image: item.image || ""
      }));
    console.log("Cart Items:", cartItems);
    console.log("Food List:", food_list);
    console.log("Checkout Items:", items);
    if (items.length === 0) {
      alert("No valid food items found in your cart!");
      return;
    }

    try {
      setLoading(true);

      // ---------------- COD PAYMENT ----------------

      if (paymentMethod === "COD") {
        const response = await fetch(
          "https://food-delivery-backend-a263.onrender.com/api/order/place",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: token
            },
            body: JSON.stringify({
              items,
              address
            })
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to place COD order"
          );
        }

        completeOrder({
          orderId: data.orderId,
          items,
          amount: data.amount,
          address,
          paymentMethod: "COD"
        });

        return;
      }

      // ---------------- ONLINE PAYMENT ----------------

      const scriptLoaded = await loadRazorpay();

      if (!scriptLoaded) {
        throw new Error(
          "Razorpay checkout could not be loaded. Please try again."
        );
      }

      // Create Razorpay order on backend
      const response = await fetch(
        "https://food-delivery-backend-a263.onrender.com/api/order/create-razorpay-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token
          },
          body: JSON.stringify({
            items,
            address
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to create online order"
        );
      }

      // Razorpay Checkout Options
      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: "Tomato Food Delivery",
        description: "Food Order Payment",
        order_id: data.razorpayOrderId,

        prefill: {
          name: `${address.firstName} ${address.lastName}`,
          email: address.email,
          contact: address.phone
        },

        theme: {
          color: "#ff4c24"
        },

        // Payment successful: Verify on backend
        handler: async function (paymentResponse) {
          try {
            const verifyResponse = await fetch(
              "https://food-delivery-backend-a263.onrender.com/api/order/verify-razorpay-payment",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: token
                },
                body: JSON.stringify(paymentResponse)
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(
                verifyData.message || "Payment verification failed"
              );
            }

            completeOrder({
              orderId: verifyData.orderId,
              items,
              amount: data.amount / 100,
              address,
              paymentMethod: "Online",
              paymentStatus: "Paid"
            });

          } catch (error) {
            console.error("Payment verification error:", error);

            alert(
              "Payment verification failed. Please contact support with your payment details. Do not retry payment until the status is checked."
            );

            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error);

        alert(
          response.error.description || "Payment failed. Please try again."
        );

        setLoading(false);
      });

      razorpay.open();

    } catch (error) {
      console.error("Order submission error:", error);

      alert(
        error.message || "Unable to connect to the server"
      );

      setLoading(false);
    }
  };

  return (
    <form
      className="place-order"
      onSubmit={handleSubmit}
    >
      <div className="place-order-left">
        <p className="title">Delivery Information</p>

        <div className="multi-fields">
          <input
            type="text"
            name="firstName"
            placeholder="First name"
            required
          />

          <input
            type="text"
            name="lastName"
            placeholder="Last name"
            required
          />
        </div>

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          required
        />

        <input
          type="text"
          name="street"
          placeholder="Street Address"
          required
        />

        <div className="multi-fields">
          <input
            type="text"
            name="city"
            placeholder="City"
            required
          />

          <input
            type="text"
            name="state"
            placeholder="State"
            required
          />
        </div>

        <div className="multi-fields">
          <input
            type="text"
            name="zipcode"
            placeholder="ZIP Code"
            required
          />

          <input
            type="text"
            name="country"
            placeholder="Country"
            required
          />
        </div>

        <input
          type="tel"
          name="phone"
          placeholder="Phone Number"
          required
        />
      </div>

      <div className="place-order-right">
        <div className="order-summary">
          <h2>Order Summary</h2>

          {food_list.map((item) => {
            if (cartItems[item._id] > 0) {
              return (
                <div className="order-item" key={item._id}>
                  <div className="order-item-info">
                    <img src={item.image} alt={item.name} />

                    <div>
                      <p>{item.name}</p>
                      <p>Quantity: {cartItems[item._id]}</p>
                    </div>
                  </div>

                  <p>
                    ₹{item.price * cartItems[item._id]}
                  </p>
                </div>
              );
            }

            return null;
          })}
        </div>

        <div className="cart-total">
          <h2>Cart Totals</h2>

          <div className="cart-total-details">
            <p>Subtotal</p>
            <p>₹{subtotal}</p>
          </div>

          <hr />

          <div className="cart-total-details">
            <p>Delivery Fee</p>
            <p>₹{deliveryFee}</p>
          </div>

          <hr />

          <div className="cart-total-details">
            <b>Total</b>
            <b>₹{total}</b>
          </div>

          {/* Payment Method */}
          <div className="payment-method">
            <h3>Choose Payment Method</h3>

            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
              />

              <span>Cash on Delivery</span>
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="Online"
                checked={paymentMethod === "Online"}
                onChange={() => setPaymentMethod("Online")}
              />

              <span>Pay Online (Razorpay)</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || subtotal <= 0}
          >
            {loading
              ? "PLEASE WAIT..."
              : paymentMethod === "COD"
                ? "PLACE ORDER"
                : "PAY NOW"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
