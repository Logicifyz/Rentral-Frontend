import React from 'react';

function OtherProfileViewReviews() {
  // Assuming you'll add logic to fetch reviews later
  const reviews = []; // Replace with actual reviews logic

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 h-auto">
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
