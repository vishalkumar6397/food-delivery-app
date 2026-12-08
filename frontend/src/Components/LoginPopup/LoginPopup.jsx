import React, { useState } from "react";
import "./LoginPopup.css";
import { assets } from "../../assets/assets";

const LoginPopup = ({ setShowLogin }) => {
    const [currState, setCurrState] = useState("Login");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        setLoading(true);
        setError("");

        const formData = new FormData(event.currentTarget);

        const name = formData.get("name");
        const email = formData.get("email");
        const password = formData.get("password");

        const isSignup = currState === "Sign Up";

        const url = isSignup
            ? "https://food-delivery-backend-a263.onrender.com/api/user/register"
            : "https://food-delivery-backend-a263.onrender.com/api/user/login";

        const requestData = isSignup
            ? { name, email, password }
            : { email, password };

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestData)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Something went wrong"
                );
            }

            // Save JWT token
            localStorage.setItem("token", data.token);

            // Update Navbar after successful login/signup
            window.dispatchEvent(new Event("auth-change"));

            // Close Login Popup
            setShowLogin(false);

            alert(data.message);

        } catch (err) {
            console.error("Authentication error:", err);

            setError(
                err.message || "Unable to connect to server"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-popup">
            <form
                className="login-popup-container"
                onSubmit={handleSubmit}
            >
                <div className="login-popup-title">
                    <h2>{currState}</h2>

                    <img
                        onClick={() => setShowLogin(false)}
                        src={assets.cross_icon}
                        alt="Close"
                    />
                </div>

                <div className="login-popup-inputs">
                    {currState === "Sign Up" && (
                        <input
                            type="text"
                            name="name"
                            placeholder="Your name"
                            required
                        />
                    )}

                    <input
                        type="email"
                        name="email"
                        placeholder="Your email"
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        minLength={6}
                        required
                    />
                </div>

                {error && (
                    <p className="login-popup-error">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading
                        ? "Please wait..."
                        : currState === "Sign Up"
                        ? "Create account"
                        : "Login"}
                </button>

                <div className="login-popup-condition">
                    <input
                        type="checkbox"
                        required
                    />

                    <p>
                        By continuing, I agree to the terms of use
                        & privacy policy.
                    </p>
                </div>

                {currState === "Login" ? (
                    <p>
                        Create a new account?

                        <span
                            onClick={() => {
                                setCurrState("Sign Up");
                                setError("");
                            }}
                        >
                            {" "}Click here
                        </span>
                    </p>
                ) : (
                    <p>
                        Already have an account?

                        <span
                            onClick={() => {
                                setCurrState("Login");
                                setError("");
                            }}
                        >
                            {" "}Login here
                        </span>
                    </p>
                )}
            </form>
        </div>
    );
};

export default LoginPopup;
