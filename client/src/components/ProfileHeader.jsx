import React, { useState } from 'react';

// Default images
import defaultProfilePicture from "../defaultprofilepic.jpeg"; // Replace with the actual path to the default profile picture
import defaultBannerImage from "../defaultbannerpic.jpeg"; // Replace with the actual path to the default banner image

const ProfileHeader = ({ profilePicture, bannerImage, setView }) => {
  const [activeButton, setActiveButton] = useState('listings');

  const handleButtonClick = (view) => {
    console.log(defaultBannerImage)
    setActiveButton(view);
    setView(view); // Prop function to update parent component's view state
  };

  return (
    <div className="relative m-10">
      <div
        className="h-80 w-full bg-cover bg-center rounded-md"
        style={{ 
          backgroundImage: `url(${bannerImage || defaultBannerImage})`, 
          backgroundSize: 'cover', // Ensures the image covers the area
          backgroundPosition: 'center' // Centers the image
        }}
      >
        {/* Empty div to create the banner */}
      </div>
      <div className="absolute top-52 left-8">
        <img
          src={profilePicture || defaultProfilePicture}
          alt="Profile"
          className="h-45 w-45 rounded-full border-4 border-white object-cover"
          style={{
            height: '250px', // 45 * 4 = 180px
            width: '250px', // 45 * 4 = 180px
            objectFit: 'cover', // Ensures the image covers the area
          }}
        />
      </div>
      <div className="mt-20 text-center">
        <nav className="flex justify-center space-x-20 -mt-10 ml-56 relative">
          <button
            onClick={() => handleButtonClick('listings')}
            className={`text-sm font-medium pb-2 ${activeButton === 'listings' ? 'text-green-700 border-b-2 border-green-700' : 'text-gray-700 hover:text-gray-900'}`}
            style={activeButton === 'listings' ? { color: '#275B3A' } : {}}
          >
            Listings
          </button>
          <button
            onClick={() => handleButtonClick('reviews')}
            className={`text-sm font-medium pb-2 ${activeButton === 'reviews' ? 'text-green-700 border-b-2 border-green-700' : 'text-gray-700 hover:text-gray-900'}`}
            style={activeButton === 'reviews' ? { color: '#275B3A' } : {}}
          >
            Reviews
          </button>
          <button
            onClick={() => handleButtonClick('rentals')}
            className={`text-sm font-medium pb-2 ${activeButton === 'rentals' ? 'text-green-700 border-b-2 border-green-700' : 'text-gray-700 hover:text-gray-900'}`}
            style={activeButton === 'rentals' ? { color: '#275B3A' } : {}}
          >
            My Rentals
          </button>
          <button
            onClick={() => handleButtonClick('editProfile')}
            className={`text-sm font-medium pb-2 ${activeButton === 'editProfile' ? 'text-green-700 border-b-2 border-green-700' : 'text-gray-700 hover:text-gray-900'}`}
            style={activeButton === 'editProfile' ? { color: '#275B3A' } : {}}
          >
            Edit Profile
          </button>
          <button
            onClick={() => handleButtonClick('settings')}
            className={`text-sm font-medium pb-2 ${activeButton === 'settings' ? 'text-green-700 border-b-2 border-green-700' : 'text-gray-700 hover:text-gray-900'}`}
            style={activeButton === 'settings' ? { color: '#275B3A' } : {}}
          >
            Settings
          </button>
          <button
            onClick={() => handleButtonClick('likes')}
            className={`text-sm font-medium pb-2 ${activeButton === 'likes' ? 'text-green-700 border-b-2 border-green-700' : 'text-gray-700 hover:text-gray-900'}`}
            style={activeButton === 'likes' ? { color: '#275B3A' } : {}}
          >
            Likes
          </button>
        </nav>
        <hr className="border-t border-gray-300 mt-5 ml-20" />
      </div>
    </div>
  );
};

export default ProfileHeader;
