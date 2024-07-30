import React, { useState, useEffect } from 'react';
import axios from 'axios';

const OrdersTable = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/orders');
      setOrders(response.data);
      setFilteredOrders(response.data);
      setLoading(false);
    } catch (err) {
      setError('Error fetching orders');
      setLoading(false);
    }
  };

  const handleSearch = (event) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);
    const filtered = orders.filter(order => 
      order.id.toString().toLowerCase().includes(term) ||
      order.customer_id.toString().toLowerCase().includes(term) ||
      order.product.toLowerCase().includes(term) ||
      order.category.toLowerCase().includes(term) ||
      order.status.toLowerCase().includes(term)
    );
    setFilteredOrders(filtered);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Orders Management</h1>
      <div className="mb-4 flex justify-between items-center">
        <div className="flex gap-2">
          <button className="px-4 py-2 border rounded">All Orders</button>
          <button className="px-4 py-2 border rounded">Active</button>
          <button className="px-4 py-2 border rounded">Completed</button>
          <button className="px-4 py-2 border rounded">Cancelled</button>
        </div>
        <input
          type="text"
          placeholder="Search orders..."
          value={searchTerm}
          onChange={handleSearch}
          className="px-4 py-2 border rounded"
        />
      </div>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="border p-2">Order ID</th>
            <th className="border p-2">Customer ID</th>
            <th className="border p-2">Product(s)</th>
            <th className="border p-2">Category</th>
            <th className="border p-2">Date & Time</th>
            <th className="border p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredOrders.map((order) => (
            <tr key={order.id}>
              <td className="border p-2">{order.id}</td>
              <td className="border p-2">{order.customer_id}</td>
              <td className="border p-2">{order.product}</td>
              <td className="border p-2">{order.category}</td>
              <td className="border p-2">{new Date(order.order_date).toLocaleString()}</td>
              <td className="border p-2">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold
                  ${order.status === 'Active' ? 'bg-green-100 text-green-800' :
                    order.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'}`}>
                  {order.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OrdersTable;