import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import useUserStore from '../components/userStore'; // Adjust the import according to your project structure
import CreateReviewPanel from '../components/CreateReviewPanel'; // Adjust the import according to your project structure
import UpdateReviewPanel from '../components/UpdateReviewPanel'; // Adjust the import according to your project structure

const MockChat = () => {
  const [messages, setMessages] = useState([]);
  const [showReviewPanel, setShowReviewPanel] = useState(false);
  const [showUpdatePanel, setShowUpdatePanel] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState(null);
  const { register, handleSubmit, reset } = useForm();
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    // Fetch existing messages from the backend
    const fetchMessages = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/messages');
        setMessages(response.data);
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

  const handleUpdateReview = (reviewId) => {
    setSelectedReviewId(reviewId);
    setShowUpdatePanel(true);
    setShowReviewPanel(false);
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3">Chat</h2>
        <div className="overflow-y-auto h-64 border-t border-gray-300">
          {messages.map((message, index) => (
            <div key={index} className="mb-4">
              <div className="text-sm text-gray-600">
                <span className="font-semibold">{message.username}</span> - {new Date(message.timestamp).toLocaleString()}
              </div>
              <p className="text-gray-800">{message.text}</p>
            </div>
          ))}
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
            setShowUpdatePanel(false);
          }}
          className="bg-green-500 text-white font-semibold py-2 px-4 rounded hover:bg-green-600 mr-4"
        >
          {showReviewPanel ? 'Close Review Panel' : 'Add a Review'}
        </button>
        <button
          type="button"
          onClick={() => {
            setShowUpdatePanel(!showUpdatePanel);
            setShowReviewPanel(false);
          }}
          className="bg-yellow-500 text-white font-semibold py-2 px-4 rounded hover:bg-yellow-600"
        >
          {showUpdatePanel ? 'Close Update Panel' : 'Update a Review'}
        </button>
      </form>
      {showReviewPanel && <CreateReviewPanel productId="your-product-id-here" />}
      {showUpdatePanel && <UpdateReviewPanel reviewID={selectedReviewId} />}
    </div>
  );
};

export default MockChat;