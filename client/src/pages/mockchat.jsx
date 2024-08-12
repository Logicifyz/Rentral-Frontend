import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import useUserStore from '../components/userStore'; // Adjust the import according to your project structure
import CreateReviewPanel from '../components/CreateReviewPanel'; // Adjust the import according to your project structure
import ReviewList from '../components/ReviewList'; // Adjust the import according to your project structure

const MockChat = () => {
  const [messages, setMessages] = useState([]);
  const [showReviewPanel, setShowReviewPanel] = useState(false);
  const { register, handleSubmit, reset } = useForm();
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    // Fetch existing messages from the backend
    const fetchMessages = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/messages');
        if (Array.isArray(response.data)) {
          setMessages(response.data);
        } else {
          console.error('Unexpected response data format:', response.data);
        }
      } catch (error) {
        console.error('Error fetching messages:', error);
      }
    };
    fetchMessages();
  }, []);

  const onSubmit = async (data) => {
    const newMessage = {
      text: data.text,
      userId: user.userID,
      username: user.username,
      timestamp: new Date().toISOString(),
    };
    try {
      const response = await axios.post('http://localhost:3001/api/messages', newMessage);
      setMessages((prevMessages) => [...prevMessages, response.data]);
      reset(); // Reset the form after successful submission
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3">Chat</h2>
        <div className="overflow-y-auto h-64 border-t border-gray-300">
          {Array.isArray(messages) && messages.length > 0 ? (
            messages.map((message, index) => (
              <div key={index} className="mb-4">
                <div className="text-sm text-gray-600">
                  <span className="font-semibold">{message.username}</span> - {new Date(message.timestamp).toLocaleString()}
                </div>
                <p className="text-gray-800">{message.text}</p>
              </div>
            ))
          ) : (
            <p>No messages to display.</p>
          )}
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow-lg p-4 mb-4">
        <textarea
          name="text"
          {...register('text')}
          className="border border-gray-300 rounded w-full p-2 mb-4"
          placeholder="Type your message..."
        ></textarea>
        <button
          type="submit"
          className="bg-blue-500 text-white font-semibold py-2 px-4 rounded hover:bg-blue-600 mr-4"
        >
          Send
        </button>
        <button
          type="button"
          onClick={() => {
            setShowReviewPanel(!showReviewPanel);
          }}
          className="bg-green-500 text-white font-semibold py-2 px-4 rounded hover:bg-green-600"
        >
          {showReviewPanel ? 'Close Review Panel' : 'Add a Review'}
        </button>
      </form>
      {showReviewPanel && <CreateReviewPanel productId="your-product-id-here" />}
      <ReviewList
        onUpdateReview={(reviewId) => {
          // Handle update review logic here
          console.log('Update review:', reviewId);
        }}
        onDeleteReview={(reviewId) => {
          // Handle delete review logic here
          console.log('Delete review:', reviewId);
        }}
      />
    </div>
  );
};

export default MockChat;
