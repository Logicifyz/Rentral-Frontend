import React, { useState } from 'react';
import axios from 'axios';

const Report = () => {
  const [newReport, setNewReport] = useState({ listingId: '', userId: '', reason: '' });
  const [message, setMessage] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewReport({ ...newReport, [name]: value });
  };

  const handleCreateReport = async () => {
    try {
      const response = await axios.post('http://localhost:3001/report', newReport);
      setMessage('Report Submitted!');
      setNewReport({ listingId: '', userId: '', reason: '' });
      setTimeout(() => {
        setIsModalOpen(false);
        setMessage('');
      }, 2000);
    } catch (error) {
      console.error('Error creating report:', error);
      setMessage('Failed to create report.');
    }
  };

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setMessage('');
  };

  return (
    <div>
      <button onClick={openModal} className="text-green-500 text-2xl">
        ❗
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="fixed inset-0 bg-gray-800 opacity-75"></div>
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto relative">
            <button onClick={closeModal} className="absolute top-2 right-2 text-gray-600 text-2xl">
              &times;
            </button>
            <h2 className="text-2xl font-semibold mb-4">Submit a Report</h2>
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
              className="bg-green-900 text-white py-2 px-4 rounded hover:bg-green-700"
            >
              Submit
            </button>
            {message && <p className="mt-4 text-red-500">{message}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default Report;
