import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import ItemCard from './ItemCard';
import ReportModal from './ReportModal';
import useUserStore from '../components/userStore'; // Import the user store

const ItemList = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [priceOrder, setPriceOrder] = useState('');
  const [priceRange, setPriceRange] = useState(['', '']);
  const [locationFilter, setLocationFilter] = useState('');
  const [conditionFilter, setConditionFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [reportListingId, setReportListingId] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user); // Get logged-in user
  const setUser = useUserStore((state) => state.setUser); // Get function to set user in store

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const search = query.get('search');
    if (search) {
      setSearchTerm(search);
    }
  }, [location.search]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3001/items/all');
  
      if (response.data && Array.isArray(response.data)) {
        const itemsWithBase64Images = response.data
          .filter(item => item.userID !== user.userID) // Exclude the current user's items
          .map(item => {
            if (item.image) {
              const base64String = btoa(
                new Uint8Array(item.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
              );
              return { ...item, image: base64String };
            }
            return item;
          });
  
        setItems(itemsWithBase64Images);
      } else {
        console.error('Response data is not an array:', response.data);
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Error fetching items:', error);
      setErrorMessage('Error fetching items!');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };
  

  const handlePriceRangeChange = (index, value) => {
    const newRange = [...priceRange];
    newRange[index] = Math.max(0, Math.min(999999999999, Number(value) || ''));
    setPriceRange(newRange);
  };

  const filteredItems = items
    .filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase().trim()))
    .filter(item => !locationFilter || item.community === locationFilter)
    .filter(item => !conditionFilter || item.condition === conditionFilter)
    .filter(item => !categoryFilter || item.category === categoryFilter)
    .filter(item => {
      const minPrice = priceRange[0] === '' ? 0 : priceRange[0];
      const maxPrice = priceRange[1] === '' ? 999999999999 : priceRange[1];
      return item.price >= minPrice && item.price <= maxPrice;
    })
    .sort((a, b) => {
      if (priceOrder === 'lowToHigh') {
        return a.price - b.price;
      } else if (priceOrder === 'highToLow') {
        return b.price - a.price;
      } else {
        return 0;
      }
    });

  const closeErrorModal = () => {
    setShowErrorModal(false);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Item Gallery</h1>
      <input
        type="text"
        placeholder="Search by name"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="border rounded p-2 w-full mb-4"
      />

      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex flex-col w-60">
          <label className="block mb-2">Filter by Price</label>
          <select
            value={priceOrder}
            onChange={(e) => setPriceOrder(e.target.value)}
            className="border rounded p-2 w-full mb-2"
          >
            <option value="">Select Order</option>
            <option value="lowToHigh">Low to High</option>
            <option value="highToLow">High to Low</option>
          </select>
        </div>
        
        <div className="flex flex-col w-60">
          <label className="block mb-2">Price Range</label>
          <div className="flex space-x-2">
            <div className="relative w-full">
              <span className="absolute left-2 top-2 text-gray-500">$</span>
              <input
                type="number"
                min="0"
                max="999999999999"
                placeholder="min"
                value={priceRange[0]}
                onChange={(e) => handlePriceRangeChange(0, e.target.value)}
                className="border rounded pl-6 p-2 w-full"
              />
            </div>
            <span className="self-center">-</span>
            <div className="relative w-full">
              <span className="absolute left-2 top-2 text-gray-500">$</span>
              <input
                type="number"
                min="0"
                max="999999999999"
                placeholder="max"
                value={priceRange[1]}
                onChange={(e) => handlePriceRangeChange(1, e.target.value)}
                className="border rounded pl-6 p-2 w-full"
              />
            </div>
          </div>
        </div>
        
        <div className="flex flex-col w-60">
          <label className="block mb-2">Filter by Location</label>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="border rounded p-2 w-full"
          >
            <option value="">Select Location</option>
            <option value="Ang Mo Kio">Ang Mo Kio</option>
            <option value="Hougang">Hougang</option>
            <option value="Serangoon">Serangoon</option>
            <option value="SengKang">SengKang</option>
            <option value="Bedok">Bedok</option>
            <option value="Yishun">Yishun</option>
          </select>
        </div>
        
        <div className="flex flex-col w-60">
          <label className="block mb-2">Filter by Condition</label>
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
            className="border rounded p-2 w-full"
          >
            <option value="">Select Condition</option>
            <option value="New">New</option>
            <option value="Lightly Used">Lightly Used</option>
            <option value="Used">Used</option>
            <option value="Heavily Used">Heavily Used</option>
          </select>
        </div>

        <div className="flex flex-col w-60">
          <label className="block mb-2">Filter by Category</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border rounded p-2 w-full"
          >
            <option value="">Select Category</option>
            <option value="Clothing">Clothing</option>
            <option value="Electronics">Electronics</option>
            <option value="Furniture">Furniture</option>
            <option value="Books">Books</option>
            <option value="Cooking appliance">Cooking appliance</option>
            <option value="Home appliances">Home appliances</option>
            <option value="Utility Tools">Utility Tools</option>
            <option value="Hobbies and Toys">Hobbies and Toys</option>
            <option value="Sports equipment">Sports equipment</option>
            <option value="Pet Supplies">Pet Supplies</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg">
            <h2 className="text-xl font-bold">Loading...</h2>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <ItemCard
              key={item.listing_id}
              item={item}
              showActions={false}
              showReport={true}
              onReport={(listingId) => setReportListingId(listingId)}
            />
          ))
        ) : (
          <p>No items available</p>
        )}
      </div>

      <ReportModal
        isOpen={!!reportListingId}
        onClose={() => setReportListingId(null)}
        listingId={reportListingId}
      />

      {showErrorModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg max-w-sm mx-auto">
            <h2 className="text-xl font-bold mb-4">Error</h2>
            <p>{errorMessage}</p>
            <button
              onClick={closeErrorModal}
              className="mt-4 px-4 py-2 bg-green-900 text-white rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemList;
