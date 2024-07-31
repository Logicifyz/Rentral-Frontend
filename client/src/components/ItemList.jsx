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
          .filter(item => !user || item.userID !== user.userID) // Exclude the current user's items if user is defined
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
        {/* Filter Controls */}
        {/* (Code for price order, price range, location, condition, and category filters) */}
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

      {reportListingId && <ReportModal listingId={reportListingId} onClose={() => setReportListingId(null)} />}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <ItemCard
              key={item._id}
              item={item}
              onReport={() => setReportListingId(item._id)}
              user={user} // Pass user information to ItemCard
              showReport={true} // Adjust as needed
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
