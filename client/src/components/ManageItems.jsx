import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useUserStore from '../components/userStore';

const ManageItems = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [images, setImages] = useState([]);
  const [community, setCommunity] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const user = useUserStore((state) => state.user);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = user?.token;
        if (!token) {
          throw new Error('No token found');
        }

        const response = await axios.get('http://localhost:3001/api/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const profileData = response.data.user;
        setCommunity(profileData.community);
      } catch (error) {
        console.error('Error fetching profile:', error);
        setErrorMessage('Failed to fetch profile');
        setShowErrorModal(true);
      }
    };

    fetchProfile();
  }, [user?.token]);

  const addItem = async () => {
    if (!name || !description || !price || !category || !condition || images.length === 0) {
      setErrorMessage('All fields, including at least one image, are required!');
      setShowErrorModal(true);
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('category', category);
    formData.append('community', community);
    formData.append('condition', condition);
    images.forEach((image, index) => {
      formData.append(`images`, image);
    });

    console.log('Community being used:', community);

    setLoading(true);
    try {
      await axios.post('http://localhost:3001/items', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${user.token}`,
        },
      });
      resetForm();
      setSuccessMessage('Item added successfully!');
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error adding item:', error);
      setErrorMessage('Error adding item!');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setCondition('');
    setImages([]);
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    if (selectedFiles.length + images.length > 5) {
      setErrorMessage('Please upload only up to 5 images.');
      setShowErrorModal(true);
      return;
    }

    setImages((prevImages) => [...prevImages, ...selectedFiles]);
  };

  const closeErrorModal = () => {
    setShowErrorModal(false);
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mt-6 mb-4 text-center">What are you listing today?</h2>
      <div className="bg-white shadow-md rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <div className="border-dashed border-4 border-gray-300 p-4 flex flex-col items-center justify-center md:h-full">
            <label className="cursor-pointer">
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                multiple
                required
              />
              <div className="text-center">
                <div className="text-4xl mb-4">+</div>
                <p>Select Photos</p>
                <p className="text-gray-500">(Select photos for your listing)</p>
              </div>
            </label>
            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                {images.map((image, index) => (
                  <img
                    key={index}
                    src={URL.createObjectURL(image)}
                    alt={`Selected ${index}`}
                    className="w-24 h-24 object-cover"
                  />
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-col justify-between h-full">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                placeholder="Listing Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border rounded p-3 w-full"
                required
              />
              <input
                type="number"
                placeholder="Price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                onKeyDown={(e) => {
                  if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
                className="border rounded p-3 w-full"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="border rounded p-3 w-full"
                required
              >
                <option value="" disabled>Select Category</option>
                <option value="Devices">Devices</option>
                <option value="Gaming">Gaming</option>
                <option value="Mobility">Mobility</option>
                <option value="Cooking appliance">Cooking appliance</option>
                <option value="Home appliances">Home appliances</option>
                <option value="Utility Tools">Utility Tools</option>
                <option value="Hobbies and Toys">Hobbies and Toys</option>
                <option value="Sports equipment">Sports equipment</option>
                <option value="Pet Supplies">Pet Supplies</option>
              </select>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="border rounded p-3 w-full"
                required
              >
                <option value="" disabled>Select Condition</option>
                <option value="New">New</option>
                <option value="Lightly Used">Lightly Used</option>
                <option value="Used">Used</option>
                <option value="Heavily Used">Heavily Used</option>
              </select>
            </div>
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border rounded p-3 w-full h-full"
              required
            />
          </div>
        </div>
        <div className="flex justify-center mt-4">
          <button
            onClick={addItem}
            className="px-4 py-2 rounded bg-green-900 text-white"
          >
            List now
          </button>
        </div>
      </div>
      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg">
            <h2 className="text-xl font-bold">Loading...</h2>
          </div>
        </div>
      )}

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

      {showSuccessModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg max-w-sm mx-auto">
            <h2 className="text-xl font-bold mb-4">Success</h2>
            <p>{successMessage}</p>
            <button
              onClick={closeSuccessModal}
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

export default ManageItems;
