import React, { useState } from 'react';
import axios from 'axios';

const Report = () => {
  const [newReport, setNewReport] = useState({ listingId: '', userId: '', reason: '', description: '' });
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
      setNewReport({ listingId: '', userId: '', reason: '', description: '' });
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

  const listings = [
    {
      id: 1,
      title: 'Ferrari SF90',
      description: 'vroom vroom zooooooooooooom',
      imageUrl: 'https://i.pinimg.com/736x/63/1f/81/631f8198b171ee96d70965a401dec35c.jpg',
      price: '$2000/month',
    },
    {
      id: 2,
      title: 'Mclaren P1',
      description: 'lightning mcqueenn kaaaaaaaaaaaaaaachowwwwwwwwwwwwww',
      imageUrl: 'https://i.pinimg.com/564x/3b/64/04/3b64040d4d0bae17fc41ada35c097bb1.jpg',
      price: '$2500/month',
    },
    {
      id: 3,
      title: 'Yamaha R1',
      description: 'we go FASSSSSSSSSSSSSSSSSSSTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      imageUrl: 'https://i.pinimg.com/736x/76/18/17/761817f433cba40b9a7faff1b0de0bc0.jpg',
      price: '$1500/month',
    },
    {
      id: 4,
      title: 'Gangsta Car',
      description: 'im tryna fuh',
      imageUrl: 'https://i.pinimg.com/564x/89/e0/80/89e08005566f65e31643b463ffb79163.jpg',
      price: '$10/month',
    },
    {
      id: 5,
      title: 'Coca Cocar',
      description: 'no diet, allsugar',
      imageUrl: 'https://i.pinimg.com/564x/66/83/37/6683374323b2275775b52d76c1710d4b.jpg',
      price: '$4.50/month',
    },
    {
      id: 6,
      title: 'SpiderMeow',
      description: 'Friendly neighbourhood SpiderMeow, names Peter Purkker',
      imageUrl: 'https://i.pinimg.com/564x/bf/9e/97/bf9e973c6bdd01671e97d46ee48b39df.jpg',
      price: '$150/month',
    }
  ];

  return (
    <div className="container mx-auto mt-8">
      <h1 className="text-3xl font-semibold mb-4">Rental Listings</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {listings.map((listing) => (
          <div key={listing.id} className="bg-white p-4 rounded-lg shadow-md">
            <img src={listing.imageUrl} alt={listing.title} className="rounded-lg mb-4 w-full h-64 object-cover" />
            <h2 className="text-xl font-semibold mb-2">{listing.title}</h2>
            <p className="text-gray-600 mb-2">{listing.description}</p>
            <p className="text-gray-600 mb-2">{listing.price}</p>
            <div className="flex justify-between mt-4">
              <button className="bg-green-900 text-white py-2 px-4 rounded hover:bg-green-700">
                Rent
              </button>
              <button onClick={openModal} className="text-red-500 text-2xl">!!</button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="fixed inset-0 bg-gray-700 opacity-75"></div>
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
              className="mb-4 p-2 border border-gray-200 rounded w-full"
            />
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
            {message && <p className="mt-4 text-red-500">{message}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default Report;
