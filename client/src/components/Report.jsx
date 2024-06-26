// frontend/src/components/Report.jsx
import React, { useState } from 'react';
import axios from 'axios';

const Report = () => {
  const [newReport, setNewReport] = useState({ listingId: '', userId: '', reason: '' });
  const [message, setMessage] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewReport({ ...newReport, [name]: value });
  };

  const handleCreateReport = async () => {
    try {
      const response = await axios.post('http://localhost:3001/report', newReport);
      setMessage('Report Submitted!');
      setNewReport({ listingId: '', userId: '', reason: '' });
    } catch (error) {
      console.error('Error creating report:', error);
      setMessage('Failed to create report.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Submit a Report</h2>
      <p className="mt-6 text-base leading-7 text-gray-600">Why are you reporting this listing?</p>
      <input
        type="text"
        name="listingId"
        value={newReport.listingId}
        onChange={handleInputChange}
        placeholder="Listing ID"
        className="mb-4 p-2 border border-gray-300 rounded w-full"
      />
      <input
        type="text"
        name="userId"
        value={newReport.userId}
        onChange={handleInputChange}
        placeholder="User ID"
        className="mb-4 p-2 border border-gray-300 rounded w-full"
      />
      <input
        type="text"
        name="reason"
        value={newReport.reason}
        onChange={handleInputChange}
        placeholder="Reason"
        className="mb-4 p-2 border border-gray-300 rounded w-full"
      />
      <button
        onClick={handleCreateReport}
        className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-700"
      >
        Submit 
      </button>
      {message && <p className="mt-4 text-red-500">{message}</p>}
    </div>
  );
};

export default Report;
