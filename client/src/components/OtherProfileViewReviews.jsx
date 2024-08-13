import React, { useEffect, useState } from 'react';
import axios from 'axios'; // Ensure axios is installed and imported
import useUserStore from './userStore'; // Adjust import based on your file structure

function OtherProfileViewReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = useUserStore((state) => state.user); // Get the user object from Zustand store

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const userID = user.userID; // Get the userID from the user object
        const response = await axios.get(`http://localhost:3001/reviews/reviews/${userID}`); // Fetch reviews from backend
        setReviews(response.data.reviews); // Set reviews from backend response
      } catch (err) {
        setError(err.message); // Handle errors
      } finally {
        setLoading(false); // Set loading state to false
      }
    };

    fetchReviews();
  }, [user.userID]); // Refetch reviews if userID changes

  if (loading) return <p className="text-center">Loading...</p>; // Show loading state
  if (error) return <p className="text-center text-red-600">{error}</p>; // Show error state

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 h-auto">
        <h2 className="text-2xl font-bold mb-4 text-center">Reviews</h2>
        {reviews.length > 0 ? (
          <div>
            {reviews.map((review) => (
              <div key={review.reviewID} className="mb-4 p-4 border rounded-md">
                <h3 className="text-xl font-semibold">{review.title}</h3>
                <p className="text-gray-700">Rating: {review.rating}</p>
                <p className="text-gray-600">{review.reviewText}</p>
                <p className="text-gray-500">Item Condition: {review.itemCondition}</p>
                <p className="text-gray-500">Communication with Owner: {review.communicationWithOwner}</p>
                {/* Exclude image if it exists */}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-600">No reviews yet</p>
        )}
      </div>
    </div>
  );
}

export default OtherProfileViewReviews;
