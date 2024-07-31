import React, { useState, useEffect } from 'react';

const EditItemModal = ({ isOpen, onClose, item, onSave }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [community, setCommunity] = useState('');
  const [condition, setCondition] = useState('');
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (item) {
      setName(item.name);
      setDescription(item.description);
      setPrice(item.price);
      setCategory(item.category);
      setCommunity(item.community);
      setCondition(item.condition);
      setImage(null);
    }
  }, [item]);

  const handleSave = () => {
    const updatedItem = {
      ...item,
      name,
      description,
      price,
      category,
      community,
      condition,
      image
    };
    onSave(updatedItem);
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
          onChange={(e) => setImage(e.target.files[0])}
          className="border rounded p-2 w-full mb-4"
        />
        <div className="flex justify-end space-x-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-500 text-white rounded">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 bg-green-900 text-white rounded">Save</button>
        </div>
      </div>
    </div>
  );
};

export default EditItemModal;
