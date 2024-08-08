import React, { useState, useEffect } from 'react';
import ProfileHeader from '../components/ProfileHeader';
import ProfileViewSettings from '../components/ProfileViewSettings';
import ProfileViewEditProfile from '../components/ProfileViewEditProfile';
import ProfileViewReviews from '../components/ProfileViewReviews';
import ProfileViewMyListings from '../components/ProfileViewListings';
import ProfileViewRentals from '../components/ProfileViewMyRentals';
import ProfileViewDetailsPanel from '../components/ProfileViewDetailsPanel';
import Likes from '../components/Likes'; // Import the Likes component
import useUserStore from '../components/userStore';
import axios from 'axios';

const ProfileView = () => {
  const [view, setView] = useState('listings');
  const [bannerPic, setBannerPic] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        console.log('Fetching images for user:', user.userID);
        const response = await axios.get('http://localhost:3001/api/userimages', {
          params: { userID: user.userID },
        });
        const { profilePicture, bannerPicture } = response.data;
        setProfilePic(profilePicture);
        console.log("ProfileView profilePic:", profilePic)
        setBannerPic(bannerPicture);
        console.log(profilePic)
        console.log('Images fetched:', response.data);
      } catch (error) {
        console.error('Error fetching images:', error);
      }
    };
    fetchImages();
  }, [user.userID]);

  const renderView = () => {
    switch (view) {
      case 'listings':
        return <ProfileViewMyListings />;
      case 'reviews':
        return <ProfileViewReviews />;
      case 'rentals':
        return <ProfileViewRentals />;
      case 'editProfile':
        return <ProfileViewEditProfile />;
      case 'settings':
        return <ProfileViewSettings />;
      case 'likes':
        return <Likes />;
      default:
        return <ProfileViewMyListings />;
    }
  };

  return (
    <div>
      <ProfileHeader
        bannerImage={bannerPic}
        profilePicture={profilePic}
        setView={setView}
      />
      <div className="flex p-4">
        <div className="w-1/3 p-4">
          <ProfileViewDetailsPanel />
        </div>
        <div className="w-2/3 p-4">
          {renderView()}
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
