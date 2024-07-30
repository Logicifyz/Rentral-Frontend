import React, { useState } from 'react';
import axios from 'axios';

const ReportModal = ({ isOpen, onClose, listingId }) => {
  const [newReport, setNewReport] = useState({ listingId: '', userId: '', reason: '', description: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewReport({ ...newReport, [name]: value });
  };

  const handleCreateReport = async () => {
    setError('');
    setMessage('');

    // Input validation
    if (!Number.isInteger(Number(newReport.listingId))) {
      setError('Listing ID must be an integer.');
      return;
    }
    if (!newReport.userId.trim()) {
      setError('User ID is required.');
      return;
    }
    if (!newReport.reason.trim()) {
      setError('Reason is required.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:3001/report', { ...newReport, listingId });
      setMessage('Report Submitted!');
      setNewReport({ listingId: '', userId: '', reason: '', description: '' });
      setTimeout(() => {
        onClose();
        setMessage('');
      }, 2000);
    } catch (error) {
      console.error('Error creating report:', error);
      setError('Failed to submit report. Please try again.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="fixed inset-0 bg-gray-700 opacity-75"></div>
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto relative">
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-600 text-2xl">
          &times;
        </button>
        <h2 className="text-2xl font-semibold mb-4">Submit a Report</h2>
        {error && <p className="mb-4 text-red-500">{error}</p>}
        <p className="mt-6 text-base leading-7 text-gray-600">Why are you reporting this listing?</p>
        <input
          type="text"
          name="userId"
          value={newReport.userId}
          onChange={handleInputChange}
          placeholder="User ID"
          className="mb-4 p-2 border border-gray-200 rounded w-full"
        />
        <div className="mb-4">
          <label className="block text-gray-600 text-sm font-semibold mb-2">Reason</label>
          <select
            name="reason"
            value={newReport.reason}
            onChange={handleInputChange}
            className="p-2 border border-gray-200 rounded w-full"
          >
            <option value="">Select a reason</option>
            <option value="spam">Spam</option>
            <option value="inappropriate">Inappropriate content</option>
            <option value="other">Other</option>
          </select>
        </div>
        <textarea
          name="description"
          value={newReport.description}
          onChange={handleInputChange}
          placeholder="Description"
          className="mb-4 p-2 border border-gray-200 rounded w-full"
          rows="4"
        ></textarea>
        <button
          onClick={handleCreateReport}
          className="bg-green-900 text-white py-2 px-4 rounded hover:bg-green-700"
        >
          Submit
        </button>
        {message && <p className="mt-4 text-green-500">{message}</p>}
      </div>
    </div>
  );
};

export default ReportModal;
