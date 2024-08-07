import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Confirmation Modal Component
const ConfirmationModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-600 bg-opacity-50">
      <div className="bg-white p-4 rounded-lg shadow-lg max-w-sm w-full">
        <h3 className="text-lg font-semibold mb-4">Confirm Deletion</h3>
        <p className="mb-4">Are you sure you want to delete this item?</p>
        <div className="flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="p-2 bg-gray-500 text-white rounded"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="p-2 bg-red-500 text-white rounded"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showModal, setShowModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get('http://localhost:3001/orders');
        const data = response.data;
        if (Array.isArray(data)) {
          setOrders(data);
          setFilteredOrders(data);
        } else {
          console.error('Unexpected response format:', data);
          setOrders([]); // Fallback to empty array if the format is unexpected
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
        setOrders([]); // Optionally set an empty array on error
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    let filtered = orders;

    if (filterStatus) {
      filtered = filtered.filter(order => order.status === filterStatus);
    }

    if (searchTerm) {
      filtered = filtered.filter(order => 
        order.orderid.includes(searchTerm) ||
        order.Item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.Item.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (sortOrder === 'asc') {
      filtered.sort((a, b) => new Date(a.dateOfOrder) - new Date(b.dateOfOrder));
    } else {
      filtered.sort((a, b) => new Date(b.dateOfOrder) - new Date(a.dateOfOrder));
    }

    setFilteredOrders(filtered);
  }, [filterStatus, searchTerm, sortOrder, orders]);

  const handleUpdate = async (id) => {
    try {
      await axios.put(`http://localhost:3001/orders/${id}`, { status });
      const updatedOrders = orders.map((order) =>
        order.orderid === id ? { ...order, status } : order
      );
      setOrders(updatedOrders);
      setSelectedOrder(null);
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/orders/${id}`);
      setOrders(orders.filter((order) => order.orderid !== id));
    } catch (error) {
      console.error('Error deleting order:', error);
    }
  };

  const confirmDelete = () => {
    if (orderToDelete) {
      handleDelete(orderToDelete);
      setOrderToDelete(null);
    }
    setShowModal(false);
  };

  const toggleDetails = (orderId) => {
    setOrders(
      orders.map((order) =>
        order.orderid === orderId ? { ...order, expanded: !order.expanded } : order
      )
    );
  };

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Order Management</h2>
      <div className="mb-4 flex justify-between items-center">
        <input
          type="text"
          placeholder="Search by Order ID, Listing Name, or Category"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="p-2 border border-gray-300 rounded"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="p-2 border border-gray-300 rounded"
        >
          <option value="">Filter by Status</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button
          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          className="p-2 bg-blue-500 text-white rounded"
        >
          Sort by Date ({sortOrder === 'asc' ? 'Asc' : 'Desc'})
        </button>
      </div>
      {filteredOrders.length > 0 ? (
        <ul>
          {filteredOrders.map((order) => (
            <li key={order.orderid} className="border-b border-gray-300 py-4">
              <div
                className="flex justify-between items-center cursor-pointer"
                onClick={() => toggleDetails(order.orderid)}
              >
                <div>
                  <strong>Order ID:</strong> {order.orderid}
                  <br />
                  <strong>Listing Name:</strong> {order.Item.name}
                  <br />
                  <strong>Category:</strong> {order.Item.category}
                  <br />
                  <strong>Price per Hour:</strong> ${order.Item.price}
                  <br />
                  <strong>Status:</strong>{' '}
                  <span
                    className={`font-semibold px-2 py-1 rounded ${
                      order.status === 'completed' ? 'bg-green-200' : order.status === 'cancelled' ? 'bg-red-200' : 'bg-blue-200'
                    }`}
                  >
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
                <button className="text-xs bg-gray-200 text-gray-600 py-1 px-2 rounded">
                  {order.expanded ? 'Collapse' : 'Expand'}
                </button>
              </div>
              {order.expanded && (
                <div className="mt-2">
                  <p>
                    <strong>Renter:</strong> {order.renter.username}
                    <br />
                    <strong>Rentee:</strong> {order.rentee.username}
                    <br />
                    <strong>Date of Order:</strong>{' '}
                    {new Date(order.dateOfOrder).toLocaleString()}
                  </p>
                  {selectedOrder === order.orderid ? (
                    <div className="mt-2 flex flex-col space-y-2">
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="p-2 border border-gray-300 rounded"
                      >
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        onClick={() => handleUpdate(order.orderid)}
                        className="p-2 bg-green-500 text-white rounded"
                      >
                        Update
                      </button>
                      <button
                        onClick={() => setSelectedOrder(null)}
                        className="p-2 bg-gray-500 text-white rounded"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 flex space-x-2">
                      <button
                        onClick={() => setSelectedOrder(order.orderid)}
                        className="p-2 bg-slate-500 text-white rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setOrderToDelete(order.orderid);
                          setShowModal(true);
                        }}
                        className="p-2 bg-red-700 text-white rounded"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No orders found.</p>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default OrderManagement;
