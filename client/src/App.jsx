import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReviewList from './components/ReviewList';
import ReviewForm from './components/ReviewForm';
import Header from './components/Header';
import Footer from './components/Footer';

function App() {
  const [reviews, setReviews] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await axios.get('/api/reviews');
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleAddReview = async (newReview) => {
    try {
      console.log('Sending review data:', newReview); // Log the data being sent
      const response = await axios.post('/api/reviews', newReview, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      console.log('Response:', response.data); // Log the response
      setReviews([...reviews, response.data]);
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error adding review:', error.response ? error.response.data : error.message);
    }
  };

  const handleEditReview = async (editedReview) => {
    try {
      const response = await axios.put(`/api/reviews/${editedReview.reviewID}`, editedReview);
      setReviews(reviews.map(review => review.reviewID === editedReview.reviewID ? response.data : review));
      setEditingReview(null);
    } catch (error) {
      console.error('Error editing review:', error);
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      await axios.delete(`/api/reviews/${id}`);
      setReviews(reviews.filter(review => review.reviewID !== id));
    } catch (error) {
      console.error('Error deleting review:', error);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="mb-4">
              <button
                onClick={() => setIsFormOpen(true)}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
              >
                Add Review
              </button>
            </div>
           
            {isFormOpen && (
              <ReviewForm
                onSubmit={handleAddReview}
                onCancel={() => setIsFormOpen(false)}
              />
            )}
           
            {editingReview && (
              <ReviewForm
                review={editingReview}
                onSubmit={handleEditReview}
                onCancel={() => setEditingReview(null)}
              />
            )}
           
            <ReviewList
              reviews={reviews}
              onEdit={setEditingReview}
              onDelete={handleDeleteReview}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;