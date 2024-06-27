import React from 'react';
import { Star } from 'lucide-react';

// Dummy data based on the SQL model
const reviews = [
  {
    review_id: 1,
    renter_username: 'JohnDoe',
    rentee_username: 'JaneSmith',
    stars: 4,
    description: 'Great experience renting this item. Would recommend!',
    createdAt: '2024-06-15T10:30:00Z'
  },
  {
    review_id: 2,
    renter_username: 'AliceWonder',
    rentee_username: 'BobBuilder',
    stars: 5,
    description: 'Excellent service and communication. The item was in perfect condition.',
    createdAt: '2024-06-16T14:45:00Z'
  },
  // Add more dummy reviews as needed
];

const ReviewList = () => {
  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Reviews</h2>
      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.review_id} className="bg-white shadow-md rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <div>
                <span className="font-semibold">{review.renter_username}</span>
                <span className="text-gray-500"> reviewed </span>
                <span className="font-semibold">{review.rentee_username}</span>
              </div>
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i < review.stars ? "text-yellow-400 fill-current" : "text-gray-300"}
                  />
                ))}
              </div>
            </div>
            <p className="text-gray-700 mb-2">{review.description}</p>
            <div className="text-sm text-gray-500">
              {new Date(review.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewList;