import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import useOtherUserStore from './otheruserStore';
import useLikeStore from '../components/likeStore';
import useUserStore from '../components/userStore';

const defaultProfilePicture = '/defaultprofilepic.jpeg'; // Replace with the actual path to the default profile picture

const ItemCard = ({ item, onEdit, onDelete, showActions, onReport, isLoggedIn, userId, onLike, isLiked }) => {
  const [ownerDetails, setOwnerDetails] = useState(null);
  const navigate = useNavigate();
  const setOtherUser = useOtherUserStore((state) => state.setOtherUser);
  const { likeItem, unlikeItem } = useLikeStore();
  const user = useUserStore((state) => state.user); // Get logged-in user

  useEffect(() => {
    const fetchOwnerDetails = async () => {
      try {
        const response = await axios.post(`http://localhost:3001/items/itemOwner`, { userID: item.userID });
        console.log('Fetched item owner details:', response.data);
        setOwnerDetails(response.data);
      } catch (error) {
        console.error('Error fetching item owner details:', error);
      }
    };

    fetchOwnerDetails();
  }, [item.userID]);

  const renderImage = (base64String) => {
    return `data:image/jpeg;base64,${base64String}`;
  };

  const handleReportClick = (listingId) => {
    if (isLoggedIn && item.userID !== userId) {
      onReport(listingId);
    } else if (!isLoggedIn) {
      navigate('/login');
    }
  };

  const handleProfileClick = () => {
    if (ownerDetails) {
      setOtherUser(ownerDetails); // Set the other user in the store
      navigate(`/profile/${ownerDetails.userID}`); // Navigate to the profile page
      console.log('Navigating to profile:', ownerDetails);
    }
  };

  const handleLikeClick = () => {
    if (isLiked) {
      unlikeItem(user.userID, item.listing_id);
    } else {
      likeItem(user.userID, item);
    }
  };

  return (
    <div className="border rounded-lg shadow-lg flex flex-col transform transition-transform duration-200 hover:shadow-2xl hover:scale-105 relative" style={{ width: '285px', height: '360px' }}>
      <Link to={`/items/${item.listing_id}`} className="w-full h-2/3 overflow-hidden rounded-t-lg">
        {item.image && (
          <img
            src={renderImage(item.image)}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        )}
      </Link>
      <div className="p-4 bg-white flex-grow flex flex-col justify-between">
        {ownerDetails && (
          <div className="flex items-center mb-2">
            <button onClick={handleProfileClick} className="flex items-center">
              <img
                src={ownerDetails.profilePic || defaultProfilePicture} // Use default picture if profilePic is null or empty
                alt={ownerDetails.username}
                className="w-8 h-8 rounded-full mr-2"
              />
              <span>{ownerDetails.username}</span>
            </button>
          </div>
        )}
        <div>
          <h2 className="text-lg font-semibold">{item.name}</h2>
          <p className="font-bold">${item.price}/Hr</p>
          <div className="flex justify-between items-center">
            {onLike && (
              <button
                onClick={handleLikeClick}
                className={`text-3xl ${isLiked ? 'text-red-500' : 'text-gray-500'}`}
              >
                {isLiked ? '♥' : '♡'}
              </button>
            )}
            {isLoggedIn && item.userID !== userId && (
              <button
                onClick={() => handleReportClick(item.listing_id)}
                className="text-red-500 text-2xl"
              >
                !!
              </button>
            )}
          </div>
        </div>
        {showActions && (
          <div className="mt-2 flex justify-between">
            <button
              onClick={() => onEdit(item)}
              className="bg-green-900 text-white px-4 py-2 rounded"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(item.listing_id)}
              className="bg-red-500 text-white px-4 py-2 rounded"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemCard;
