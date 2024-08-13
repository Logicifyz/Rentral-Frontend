import React from 'react';
import axios from 'axios';
import useOtherUserStore from './otheruserStore'; // Adjust import based on your file structure
import { useEffect, useState } from 'react';

function OtherProfileViewReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const userID = user.userID;
        const response = await axios.get(`http://localhost:3001/reviews/reviews/${userID}`);
        setReviews(response.data.reviews);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [user.userID]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
  };

  if (loading) return <p className="text-center">Loading...</p>;
  if (error) return <p className="text-center text-red-600">{error}</p>;

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4 text-center">Reviews</h2>
        {reviews.length > 0 ? (
          // Add code here to display the list of reviews
          <div>
            {/* Map through reviews and display them here */}
          </div>
        ) : (
          <p className="text-center text-gray-600">No reviews yet</p>
        )}
      </div>
    </div>
  );
}

export default OtherProfileViewReviews;