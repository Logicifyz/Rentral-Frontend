import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import OtherProfileHeader from '../components/OtherProfileHeader';
import OtherProfileViewReviews from '../components/OtherProfileViewReviews';
import OtherProfileViewListings from '../components/OtherProfileViewListings';
import OtherProfileViewDetailsPanel from '../components/OtherProfileViewDetailsPanel';
import useOtherUserStore from '../components/otheruserStore';
import axios from 'axios';

const OthersProfileView = () => {
  const { userID } = useParams(); // Get userID from URL parameters
  const { otherUser, setOtherUser } = useOtherUserStore((state) => ({
    otherUser: state.otherUser,
    setOtherUser: state.setOtherUser
  }));
  const [view, setView] = useState('listings');
  const [bannerPic, setBannerPic] = useState('');
  const [profilePic, setProfilePic] = useState('');

  useEffect(() => {
    const fetchUserProfileImages = async () => {
      if (!userID) return; // Exit if no userID

      try {
        // Fetch user images by userID
        setOtherUser({ userID });``
        const response = await axios.get('http://localhost:3001/api/userimages', {
          params: { userID },
        });
        const { profilePicture, bannerPicture } = response.data;

        // Update state with fetched images
        setProfilePic(profilePicture);
        setBannerPic(bannerPicture);

      } catch (error) {
        console.error('Error fetching user images:', error);
      }
    };

    fetchUserProfileImages();
  }, [userID]);

  const renderView = () => {
    switch (view) {
      case 'listings':
        return <OtherProfileViewListings />;
      case 'reviews':
        return <OtherProfileViewReviews />;
      default:
        return <OtherProfileViewListings />;
    }
  };

  if (!otherUser) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <OtherProfileHeader
        bannerImage={bannerPic}
        profilePicture={profilePic}
        setView={setView}
      />
      <div className="flex p-4">
        <div className="w-1/3 p-4">
          <OtherProfileViewDetailsPanel user={otherUser} />
        </div>
        <div className="w-2/3 p-4">
          {renderView()}
        </div>
      </div>
    </div>
  );
};

export default OthersProfileView;
