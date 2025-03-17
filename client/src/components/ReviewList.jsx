import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CreateReviewPanel from './CreateReviewPanel';
import UpdateReviewPanel from './UpdateReviewPanel';
import ReviewCard from './ReviewCard';
import useUserStore from './userStore';
import { PlusCircle, RefreshCw, AlertCircle, Filter } from 'lucide-react';

function ReviewList() {
  const [reviews, setReviews] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);
  const [showCreateReview, setShowCreateReview] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [filterDropdownVisible, setFilterDropdownVisible] = useState(false);
  const currentUser = useUserStore(state => state.user);

  useEffect(() => {
    fetchReviews();
  }, [filter]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:3001/reviews/all${filter !== 'all' ? `?filter=${filter}` : ''}`, {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });
      if (response.data.success) {
        setReviews(response.data.data.filter(review => review !== undefined));
        setError('');
      } else {
        setError(response.data.message || 'Failed to fetch reviews. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch reviews. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = (reviewID) => {
    setSelectedReview(reviewID);
    setShowCreateReview(false);
  };

  const handleDelete = async (reviewID) => {
    try {
      const response = await axios.delete(`http://localhost:3001/reviews/${reviewID}`, {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });
      if (response.data.success) {
        fetchReviews();
      } else {
        setError(response.data.message || 'Failed to delete review. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete review. Please try again.');
    }
  };

  const handleUpdateComplete = () => {
    setSelectedReview(null);
    fetchReviews();
  };

  const handleCreateReview = () => {
    setShowCreateReview(true);
    setSelectedReview(null);
  };

  const handleReviewCreated = () => {
    setShowCreateReview(false);
    fetchReviews();
  };

  const handleCancel = () => {
    setShowCreateReview(false);
    setSelectedReview(null);
  };

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setFilterDropdownVisible(false); // Close the dropdown after selecting a filter
  };

  const toggleFilterDropdown = () => {
    setFilterDropdownVisible(prevState => !prevState);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-800"></div>
        </div>
      );
    }

    if (selectedReview) {
      return (
        <UpdateReviewPanel
          reviewID={selectedReview}
          onUpdateComplete={handleUpdateComplete}
          onCancel={handleCancel}
        />
      );
    }

    if (showCreateReview) {
      return (
        <CreateReviewPanel
          onReviewCreated={handleReviewCreated}
          onCancel={handleCancel}
        />
      );
    }

    return (
      <div className="space-y-8">
        {reviews.map(review => review && (
          <ReviewCard
            key={review.reviewID}
            review={review}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            currentUserID={currentUser.userID}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">Reviews</h2>
        <div className="flex space-x-4">
          <button
            onClick={handleCreateReview}
            className="bg-green-800 text-white py-2 px-4 rounded-lg hover:bg-green-900 transition-colors duration-200 flex items-center focus:outline-none focus:ring-2 focus:ring-green-800 focus:ring-opacity-50"
          >
            <PlusCircle className="w-5 h-5 mr-2" />
            Create New Review
          </button>
          <button
            onClick={fetchReviews}
            className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors duration-200 flex items-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          >
            <RefreshCw className="w-5 h-5 mr-2" />
            Refresh Reviews
          </button>
          <div className="relative">
            <button
              onClick={toggleFilterDropdown}
              className="bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200 flex items-center focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-50"
            >
              <Filter className="w-5 h-5 mr-2" />
              Filter: {filter}
            </button>
            {filterDropdownVisible && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md overflow-hidden shadow-xl z-10">
                <button
                  onClick={() => handleFilterChange('all')}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                >
                  All Reviews
                </button>
                <button
                  onClick={() => handleFilterChange('fromRenter')}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                >
                  From Renter
                </button>
                <button
                  onClick={() => handleFilterChange('fromRentee')}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                >
                  From Rentee
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
          <div className="flex items-center">
            <AlertCircle className="w-6 h-6 mr-2" />
            <p>{error}</p>
          </div>
        </div>
      )}
     
      {renderContent()}
    </div>
  );
}

export default ReviewList;
