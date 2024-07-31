import React, { useState } from 'react';
import axios from 'axios';
import useUserStore from './userStore'; // Adjust the import according to your project structure

const ImageUploadPanel = () => {
  const [profilePic, setProfilePic] = useState(null);
  const [bannerPic, setBannerPic] = useState(null);
  const user = useUserStore((state) => state.user);

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (name === 'profilePic') {
      setProfilePic(files[0]);
    } else if (name === 'bannerPic') {
      setBannerPic(files[0]);
    }
  };

  const handleUpload = async () => {
    if (!profilePic && !bannerPic) {
      alert('Please select files to upload.');
      return;
    }

    const formData = new FormData();
    if (profilePic) formData.append('profilePic', profilePic);
    if (bannerPic) formData.append('bannerPic', bannerPic);
    formData.append('userId', user.userID);

    try {
      const response = await axios.post('http://localhost:3001/api/upload', formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log(response.data);
      alert('Images uploaded successfully');
    } catch (error) {
      console.error('Error uploading images:', error);
      alert('Failed to upload images');
    }
  };

  const deleteProfilePic = async () => {
    try {
      const response = await axios.delete('http://localhost:3001/api/delete/profile-pic', {
        data: { userId: user.userID },
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      if (response.status === 400) {
        alert(response.data.message);
      } else {
        console.log(response.data.message);
        alert('Profile picture deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting profile picture:', error);
      const errorMessage = error.response?.data?.message || 'Failed to delete profile picture';
      alert(errorMessage);
    }
  };

  const deleteBannerPic = async () => {
    try {
      const response = await axios.delete('http://localhost:3001/api/delete/banner-pic', {
        data: { userId: user.userID },
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      if (response.status === 400) {
        alert(response.data.message);
      } else {
        console.log(response.data.message);
        alert('Banner picture deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting banner picture:', error);
      const errorMessage = error.response?.data?.message || 'Failed to delete banner picture';
      alert(errorMessage);
    }
  };

  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold mb-3">Upload Images</h2>
      <div className="flex flex-wrap -mx-4 mb-4">
        <div className="w-full md:w-1/2 px-4 mb-4">
          <label className="block text-gray-700">Profile Picture</label>
          <div className="flex items-center">
            <input
              type="file"
              name="profilePic"
              onChange={handleFileChange}
              className="w-full px-4 py-2 mt-2 border rounded-lg"
            />
            <button
              onClick={deleteProfilePic}
              className="ml-4 bg-red-500 text-white py-2 px-4 rounded hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
        <div className="w-full md:w-1/2 px-4 mb-4">
          <label className="block text-gray-700">Banner Picture</label>
          <div className="flex items-center">
            <input
              type="file"
              name="bannerPic"
              onChange={handleFileChange}
              className="w-full px-4 py-2 mt-2 border rounded-lg"
            />
            <button
              onClick={deleteBannerPic}
              className="ml-4 bg-red-500 text-white py-2 px-4 rounded hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
      <button
        onClick={handleUpload}
        className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-700"
      >
        Upload
      </button>
    </div>
  );
};

export default ImageUploadPanel;
