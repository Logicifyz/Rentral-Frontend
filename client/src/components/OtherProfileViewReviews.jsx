import React, { useEffect, useState } from 'react';
import axios from 'axios';
import useUserStore from './userStore';
import { Star, User, MessageCircle, Package } from 'lucide-react';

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
          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.reviewID} className="bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center">
                      <div className="w-12 h-12 rounded-full mr-4 bg-green-100 flex items-center justify-center">
                        <User className="w-6 h-6 text-green-800" />
                      </div>
                      <div>
                        <p className="font-semibold text-lg text-gray-800">{review.reviewerUsername}</p>
                        <p className="text-sm text-gray-500">{formatDate(review.reviewDate)}</p>
                      </div>
                    </div>
                    <div className="flex items-center bg-green-100 px-3 py-1 rounded-full">
                      <span className="text-xl font-bold mr-1 text-green-700">{review.rating}</span>
                      <Star className="w-5 h-5 text-green-800 fill-current" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-gray-800">{review.title}</h3>
                    <p className="text-gray-700 mb-6 leading-relaxed">{review.reviewText}</p>
                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-sm text-gray-600 mb-2 flex items-center">
                          <Package className="w-4 h-4 mr-2 text-gray-400" />
                          Item Condition
                        </h4>
                        <p className="text-gray-800">{review.itemCondition}</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-sm text-gray-600 mb-2 flex items-center">
                          <MessageCircle className="w-4 h-4 mr-2 text-gray-400" />
                          Communication
                        </h4>
                        <p className="text-gray-800">{review.communicationWithOwner}</p>
                      </div>
                    </div>
                  </div>
                </div>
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