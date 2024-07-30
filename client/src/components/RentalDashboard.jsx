import React, { useState } from 'react';
import { Search } from 'lucide-react';
import ItemStatusCard from './ItemStatusCard';

const RentalDashboard = ({ rentals }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');

  const filteredRentals = rentals.filter(rental => 
    rental.item.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filter === 'All' || rental.order.status === filter)
  );

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">My Rentals</h1>
      <div className="flex flex-col md:flex-row justify-between mb-4">
        <div className="relative mb-2 md:mb-0">
          <input
            type="text"
            placeholder="Search rentals"
            className="pl-10 pr-4 py-2 border rounded-lg w-full md:w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
        </div>
        <select
          className="px-4 py-2 border rounded-lg"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRentals.map(rental => (
          <ItemStatusCard key={rental.order.orderId} rental={rental} />
        ))}
      </div>
    </div>
  );
};

export default RentalDashboard;