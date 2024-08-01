import React, { useState, useEffect } from 'react';
import axios from 'axios';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get('http://localhost:3001/orders');
        const data = response.data;
        if (Array.isArray(data)) {
          setOrders(data);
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
      {orders.length > 0 ? (
        <ul>
          {orders.map((order) => (
            <li key={order.orderid} className="border-b border-gray-300 py-4">
              <div
                className="flex justify-between items-center cursor-pointer"
                onClick={() => toggleDetails(order.orderid)}
              >
                <div>
                  <strong>Order ID:</strong> {order.orderid}
                  <br />
                  <strong>Listing ID:</strong> {order.listingId}
                  <br />
                  <strong>Status:</strong>{' '}
                  <span
                    className={`font-semibold ${
                      order.status === 'completed' ? 'text-green-600' : order.status === 'cancelled' ? 'text-red-600' : 'text-blue-600'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <button className="text-xs bg-gray-200 text-gray-600 py-1 px-2 rounded">
                  {order.expanded ? 'Collapse' : 'Expand'}
                </button>
              </div>
              {order.expanded && (
                <div className="mt-2">
                  <p>
                    <strong>Renter ID:</strong> {order.renterId}
                    <br />
                    <strong>Rentee ID:</strong> {order.renteeId}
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
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handleUpdate(order.orderid)}
                          className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
                        >
                          Update
                        </button>
                        <button
                          onClick={() => setSelectedOrder(null)}
                          className="bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 flex justify-end space-x-2">
                      <button
                        onClick={() => setSelectedOrder(order.orderid)}
                        className="bg-yellow-500 text-white py-2 px-4 rounded hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(order.orderid)}
                        className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600"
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
        <p>No orders found.</p>
      )}
    </div>
  );
};

export default OrderManagement;
