import React, { useState, useEffect } from 'react';
import OtherProfileHeader from '../components/OtherProfileHeader';
import OtherProfileViewReviews from '../components/OtherProfileViewReviews';
import OtherProfileViewListings from '../components/OtherProfileViewListings';
import OtherProfileViewDetailsPanel from '../components/OtherProfileViewDetailsPanel';
import useOtherUserStore from '../components/otheruserStore';
import axios from 'axios';

const OthersProfileView = () => {
  const { otherUser, setOtherUser } = useOtherUserStore((state) => ({
    otherUser: state.otherUser,
    setOtherUser: state.setOtherUser
  }));
  const [view, setView] = useState('listings');
  const [bannerPic, setBannerPic] = useState('');
  const [profilePic, setProfilePic] = useState('');

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!otherUser || !otherUser.userID) return; // Exit if no other user data
  
      try {
        console.log('Fetching images for user:', otherUser.userID);
        const response = await axios.get('http://localhost:3001/api/userimages', {
          params: { userID: otherUser.userID },
        });
        const { profilePicture, bannerPicture } = response.data;
        
        console.log('Fetched banner picture URL:', bannerPicture);
        console.log('Fetched profile picture URL:', profilePicture);
  
        setProfilePic(profilePicture);
        setBannerPic(bannerPicture);
  
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };
    fetchUserProfile();
  }, [otherUser, setOtherUser]);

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
