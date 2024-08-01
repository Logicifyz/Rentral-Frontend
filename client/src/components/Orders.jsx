// src/components/Orders.jsx
import React, { useState } from 'react';
import axios from 'axios';

const Orders = () => {
  // State variables
  const [listingId, setListingId] = useState('');
  const [renterId, setRenterId] = useState('');
  const [renteeId, setRenteeId] = useState('');
  const [dateOfOrder, setDateOfOrder] = useState('');
  const [status, setStatus] = useState('active');
  const [error, setError] = useState('');

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/orders', {
        listingId,
        renterId,
        renteeId,
        dateOfOrder,
        status,
      });
      // Handle success (e.g., reset form, show success message)
      setListingId('');
      setRenterId('');
      setRenteeId('');
      setDateOfOrder('');
      setStatus('active');
      setError('');
    } catch (err) {
      // Convert error object to string for display
      const errorMessage = err.response?.data?.error || 'An error occurred';
      setError(errorMessage);
    }
  };

  return (
    <div className="max-w-lg mx-auto p-4 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-4">Create Order</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="listingId">
            Listing ID
          </label>
          <input
            type="text"
            id="listingId"
            value={listingId}
            onChange={(e) => setListingId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="renterId">
            Renter ID
          </label>
          <input
            type="number"
            id="renterId"
            value={renterId}
            onChange={(e) => setRenterId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="renteeId">
            Rentee ID
          </label>
          <input
            type="number"
            id="renteeId"
            value={renteeId}
            onChange={(e) => setRenteeId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="dateOfOrder">
            Date of Order
          </label>
          <input
            type="date"
            id="dateOfOrder"
            value={dateOfOrder}
            onChange={(e) => setDateOfOrder(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="status">
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <button
          type="submit"
          className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
        >
          Create Order
        </button>
      </form>
    </div>
  );
};

export default Orders;
