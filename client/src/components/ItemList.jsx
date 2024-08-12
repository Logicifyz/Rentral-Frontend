import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDollarSign, faTags, faMapMarkerAlt, faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import ItemCard from './ItemCard';
import ReportModal from './ReportModal';
import useUserStore from '../components/userStore';
import useLikeStore from '../components/likeStore';
import { communityOptions } from '../components/communityOptions';
import isTokenExpired from '../components/IsTokenExpired'; // **Added**: Import your token expiration checker

const ItemList = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [priceOrder, setPriceOrder] = useState('');
  const [priceRange, setPriceRange] = useState(['', '']);
  const [selectedCommunities, setSelectedCommunities] = useState([]);
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [reportListingId, setReportListingId] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const { likedItems, likeItem, unlikeItem } = useLikeStore();

  // **Added**: Check for token expiration on component mount
  useEffect(() => {
    if (user && isTokenExpired(user.token)) {
      useUserStore.setState({ user: null }); // Clear user state
      navigate('/login'); // Redirect to login page
    }
  }, [user, navigate]);

  useEffect(() => {
    if (location.state && location.state.searchTerm) {
      setSearchTerm(location.state.searchTerm);
    }
  }, [location.state]);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3001/items/all');
      if (response.data && Array.isArray(response.data)) {
        const itemsWithBase64Images = response.data
          .filter(item => !user || item.userID !== user.userID)
          .map(item => {
            if (item.images && item.images.length > 0) {
              const base64Images = item.images.map(image =>
                `data:image/jpeg;base64,${btoa(
                  new Uint8Array(image.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
                )}`
              );
              return { ...item, images: base64Images };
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

  const handleLike = (item) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const isLiked = (likedItems[user.userID] || []).some((likedItem) => likedItem.listing_id === item.listing_id);
    if (isLiked) {
      unlikeItem(user.userID, item.listing_id);
    } else {
      likeItem(user.userID, item);
    }
  };

  const handlePriceRangeChange = (index, value) => {
    const newRange = [...priceRange];
    newRange[index] = Math.max(0, Math.min(999999999999, Number(value) || ''));
    setPriceRange(newRange);
  };

  const handleCheckboxChange = (setter, value) => {
    setter(prev =>
      prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]
    );
  };

  const filteredItems = items
    .filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase().trim()))
    .filter(item => !selectedCommunities.length || selectedCommunities.includes(item.community))
    .filter(item => !selectedConditions.length || selectedConditions.includes(item.condition))
    .filter(item => !selectedCategories.length || selectedCategories.includes(item.category))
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

  const conditionOptions = ["New", "Lightly Used", "Used", "Heavily Used"];
  const categoryOptions = ["Clothing", "Electronics", "Furniture", "Books", "Cooking appliance", "Home appliances", "Utility Tools", "Hobbies and Toys", "Sports equipment", "Pet Supplies"];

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

      <div className="flex flex-wrap gap-4 mb-4 relative z-10">
        <div className="flex flex-col w-60">
          <label className="block mb-2">
            <FontAwesomeIcon icon={faDollarSign} className="text-green-500 mr-2" />
            Filter by Price
          </label>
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
          <label className="block mb-2">
            <FontAwesomeIcon icon={faDollarSign} className="text-green-500 mr-2" />
            Price Range
          </label>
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
          <label className="block mb-2">
            <FontAwesomeIcon icon={faMapMarkerAlt} className="text-green-500 mr-2" />
            Filter by Communities
          </label>
          <details className="relative">
            <summary className="cursor-pointer border rounded p-2 flex justify-between items-center">
              Select Communities
              <span className="ml-2">&#9662;</span>
            </summary>
            <div className="absolute mt-2 w-full bg-white border rounded shadow-lg max-h-60 overflow-y-auto z-20">
              {communityOptions.map(option => (
                <div key={option} className="p-2">
                  <label className="inline-flex items-center">
                    <input
                      type="checkbox"
                      value={option}
                      checked={selectedCommunities.includes(option)}
                      onChange={(e) => handleCheckboxChange(setSelectedCommunities, e.target.value)}
                      className="form-checkbox"
                    />
                    <span className="ml-2">{option}</span>
                  </label>
                </div>
              ))}
            </div>
          </details>
        </div>

        <div className="flex flex-col w-60">
          <label className="block mb-2">
            <FontAwesomeIcon icon={faCheckCircle} className="text-green-500 mr-2" />
            Filter by Condition
          </label>
          <details className="relative">
            <summary className="cursor-pointer border rounded p-2 flex justify-between items-center">
              Select Condition
              <span className="ml-2">&#9662;</span>
            </summary>
            <div className="absolute mt-2 w-full bg-white border rounded shadow-lg max-h-60 overflow-y-auto z-20">
              {conditionOptions.map(option => (
                <div key={option} className="p-2">
                  <label className="inline-flex items-center">
                    <input
                      type="checkbox"
                      value={option}
                      checked={selectedConditions.includes(option)}
                      onChange={(e) => handleCheckboxChange(setSelectedConditions, e.target.value)}
                      className="form-checkbox"
                    />
                    <span className="ml-2">{option}</span>
                  </label>
                </div>
              ))}
            </div>
          </details>
        </div>

        <div className="flex flex-col w-60">
          <label className="block mb-2">
            <FontAwesomeIcon icon={faTags} className="text-green-500 mr-2" />
            Filter by Category
          </label>
          <details className="relative">
            <summary className="cursor-pointer border rounded p-2 flex justify-between items-center">
              Select Category
              <span className="ml-2">&#9662;</span>
            </summary>
            <div className="absolute mt-2 w-full bg-white border rounded shadow-lg max-h-60 overflow-y-auto z-20">
              {categoryOptions.map(option => (
                <div key={option} className="p-2">
                  <label className="inline-flex items-center">
                    <input
                      type="checkbox"
                      value={option}
                      checked={selectedCategories.includes(option)}
                      onChange={(e) => handleCheckboxChange(setSelectedCategories, e.target.value)}
                      className="form-checkbox"
                    />
                    <span className="ml-2">{option}</span>
                  </label>
                </div>
              ))}
            </div>
          </details>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg">Loading...</div>
        </div>
      )}

      {showErrorModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg">
            <h2 className="text-xl font-bold">Error</h2>
            <p>{errorMessage}</p>
            <button onClick={closeErrorModal} className="mt-2 p-2 bg-blue-500 text-white rounded">Close</button>
          </div>
        </div>
      )}

      {reportListingId && (
        <ReportModal
          isOpen={!!reportListingId}
          onClose={() => setReportListingId(null)}
          listingId={reportListingId}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <ItemCard
              key={item.listing_id}
              item={item}
              onReport={() => setReportListingId(item.listing_id)}
              isLoggedIn={!!user}
              showActions={false}
              userId={user ? user.userID : null}
              onLike={handleLike}
              isLiked={user ? (likedItems[user.userID] || []).some((likedItem) => likedItem.listing_id === item.listing_id) : false}
            />
          ))
        ) : (
          <p className="col-span-full">No items found.</p>
        )}
      </div>  
    </div>
  );
};

export default ItemList;
