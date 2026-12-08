import './FoodItem.css';
import { useContext, useEffect, useState, useCallback } from 'react';
import { StoreContext } from '../../context/StoreContext';

const FoodItem = ({ id, name, price, description, image }) => {
    const {
        cartItems,
        addToCart,
        removeFromCart
    } = useContext(StoreContext);

    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [reviews, setReviews] = useState([]);

    const [showReviewForm, setShowReviewForm] = useState(false);
    const [selectedRating, setSelectedRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    // Fetch food reviews
    const fetchReviews = useCallback(async () => {
        try {
            const response = await fetch(
                `https://food-delivery-backend-a263.onrender.com/api/review/${id}`
            );

            const data = await response.json();

            if (response.ok && data.success) {
                setAverageRating(data.averageRating);
                setTotalReviews(data.totalReviews);
                setReviews(data.data || []);
            }
        } catch (error) {
            console.error("Rating fetch error:", error);
        }
    }, [id]);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);

    // Submit review
    const handleReviewSubmit = async (event) => {
        event.preventDefault();

        if (!selectedRating) {
            setMessage("Please select a star rating.");
            return;
        }

        if (!comment.trim()) {
            setMessage("Please write your review.");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please login to submit a review.");
            return;
        }

        try {
            setSubmitting(true);
            setMessage('');

            const response = await fetch(
                "https://food-delivery-backend-a263.onrender.com/api/review/add",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: token
                    },
                    body: JSON.stringify({
                        foodId: id,
                        rating: selectedRating,
                        comment: comment.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to submit review");
            }

            setMessage("Review submitted successfully!");
            setSelectedRating(0);
            setComment('');

            await fetchReviews();

            setShowReviewForm(false);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="food-item">
            <div className="food-item-image-container">
                <img
                    className="food-item-image"
                    src={image}
                    alt={name}
                />

                {!cartItems[id] ? (
                    <button
                        className="add"
                        onClick={() => addToCart(id)}
                        aria-label="Add to cart"
                    >
                        +
                    </button>
                ) : (
                    <div className="food-item-counter">
                        <button onClick={() => removeFromCart(id)}>
                            -
                        </button>

                        <p>{cartItems[id]}</p>

                        <button onClick={() => addToCart(id)}>
                            +
                        </button>
                    </div>
                )}
            </div>

            <div className="food-item-info">
                <div className="food-item-name-rating">
                    <p>{name}</p>

                    <div className="food-rating">
                        <span>
                            ⭐ {averageRating > 0
                                ? averageRating.toFixed(1)
                                : "New"}
                        </span>

                        <small>({totalReviews} reviews)</small>
                    </div>
                </div>

                <p className="food-item-desc">
                    {description}
                </p>

                <p className="food-item-price">
                    ₹{price}
                </p>

                {/* Review Button */}
                <button
                    className="write-review-btn"
                    onClick={() => {
                        setShowReviewForm(!showReviewForm);
                        setMessage('');
                    }}
                >
                    {showReviewForm ? "Close Review" : "Write a Review"}
                </button>

                {/* Review Form */}
                {showReviewForm && (
                    <form
                        className="food-review-form"
                        onSubmit={handleReviewSubmit}
                    >
                        <p className="review-form-title">
                            Rate this food
                        </p>

                        <div className="review-stars">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className={
                                        star <= selectedRating
                                            ? "review-star active"
                                            : "review-star"
                                    }
                                    onClick={() => setSelectedRating(star)}
                                    aria-label={`Rate ${star} stars`}
                                >
                                    ★
                                </button>
                            ))}
                        </div>

                        <textarea
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            placeholder="Write your experience..."
                            maxLength={500}
                            rows={3}
                            required
                        />

                        <button
                            type="submit"
                            className="submit-review-btn"
                            disabled={submitting}
                        >
                            {submitting ? "Submitting..." : "Submit Review"}
                        </button>

                        {message && (
                            <p className="review-message">
                                {message}
                            </p>
                        )}
                    </form>
                )}

                {/* Customer Reviews */}
                {reviews.length > 0 && (
                    <div className="food-reviews-list">
                        <h4>Customer Reviews</h4>

                        {reviews.slice(0, 3).map((review) => (
                            <div
                                className="food-review"
                                key={review._id}
                            >
                                <p className="food-review-rating">
                                    {"★".repeat(review.rating)}
                                    {"☆".repeat(5 - review.rating)}
                                </p>

                                <p className="food-review-comment">
                                    {review.comment}
                                </p>

                                <small>
                                    {new Date(review.createdAt).toLocaleDateString()}
                                </small>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FoodItem;




