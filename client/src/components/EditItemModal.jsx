import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useUserStore from '../components/userStore'; // Import the user store

const EditItemModal = ({ isOpen, onClose, item, onSave }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [community, setCommunity] = useState('');
  const [condition, setCondition] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const user = useUserStore((state) => state.user); // Get user from the store

  useEffect(() => {
    if (item) {
      setName(item.name);
      setDescription(item.description);
      setPrice(item.price);
      setCategory(item.category);
      setCommunity(item.community);
      setCondition(item.condition);
      setImages([]); // Reset images
    }
  }, [item]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
  };

  const handleSave = async () => {
    console.log('Saving item:', item);

    if (!item.listing_id) {
        console.error('Item ID is missing!', item);
        return;
    }

    setLoading(true);
    try {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);
        formData.append('price', price);
        formData.append('category', category);
        formData.append('community', community);
        formData.append('condition', condition);

        images.forEach((image) => {
            formData.append('images', image);
        });

        console.log('Sending formData to API:', formData);

        const response = await axios.patch(`http://localhost:3001/items/${item.listing_id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                Authorization: `Bearer ${user.token}`,
            },
        });

        console.log('API response after updating:', response.data);

        // Pass the updated item back to the parent component
        onSave({ ...item, ...response.data });

    } catch (error) {
        console.error('Error updating item:', error);
    } finally {
        setLoading(false);
    }
  };

  const renderImagePreviews = () => {
    return images.map((image, index) => (
      <div key={index} className="mt-4">
        <img src={URL.createObjectURL(image)} alt={`Selected ${index}`} className="w-24 h-24 object-cover" />
      </div>
    ));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
        <h2 className="text-2xl font-bold mb-4">Edit Item</h2>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded p-2 w-full mb-2"
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border rounded p-2 w-full mb-2"
        />
        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="border rounded p-2 w-full mb-2"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border rounded p-2 w-full mb-2"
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
          value={community}
          onChange={(e) => setCommunity(e.target.value)}
          className="border rounded p-2 w-full mb-2"
        >
          <option value="" disabled>Select Community</option>
          <option value="Ang Mo Kio">Ang Mo Kio</option>
          <option value="Hougang">Hougang</option>
          <option value="Serangoon">Serangoon</option>
          <option value="SengKang">SengKang</option>
          <option value="Bedok">Bedok</option>
          <option value="Yishun">Yishun</option>
        </select>
        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          className="border rounded p-2 w-full mb-2"
        >
          <option value="" disabled>Select Condition</option>
          <option value="New">New</option>
          <option value="Lightly Used">Lightly Used</option>
          <option value="Used">Used</option>
          <option value="Heavily Used">Heavily Used</option>
        </select>
        <input
          type="file"
          multiple
          onChange={handleImageChange}
          className="border rounded p-2 w-full mb-4"
        />
        <div className="flex flex-wrap space-x-2">
          {renderImagePreviews()}
        </div>
        <div className="flex justify-end space-x-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-500 text-white rounded">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 bg-green-900 text-white rounded" disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditItemModal;
  