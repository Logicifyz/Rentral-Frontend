import React, { useEffect, useState } from 'react';
import axios from 'axios';
import useUserStore from '../components/userStore'; // Adjust import based on actual file structure

const ProfileViewDetailsPanel = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userTier, setUserTier] = useState(null);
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

        setProfile(response.data.user); // Assuming response.data.user contains the user profile data
        setLoading(false);
      } catch (error) {
        console.error('Error fetching profile:', error);
        setError(error.response?.data?.message || 'Failed to fetch profile');
        setLoading(false);
      }
    };

    const fetchUserTier = async (userID) => {
      try {
        const userResponse = await axios.get(
          `http://localhost:3001/reward/user/${userID}`
        );
        setUserTier(userResponse.data.tier);
      } catch (error) {
        console.error('Error fetching user tier:', error.message);
      }
    };

    if (user?.userID) {
      fetchProfile();
      fetchUserTier(user.userID);
    }
  }, [user?.token, user?.userID]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!profile) {
    return <div>No profile data available</div>;
  }

  const tierImages = {
    bronze: './bronze.gif',
    silver: './silver.gif',
    gold: './gold.gif',
    diamond: './diamond.gif',
  };

  const currentTier = userTier ? userTier.toLowerCase() : 'bronze';
  
  return (
    <div className="flex p-4 bg-white rounded-lg h-96 shadow">
      <div className="w-1/3">
        <div className="mb-4">
          <h1 className="text-2xl font-bold">{profile.firstName} {profile.lastName}</h1>
          <p className="text-gray-600">@{profile.username}</p>
        </div>
        <p className="text-gray-600">{profile.community}</p>
        <p className="text-gray-600">Joined {new Date(profile.createdAt).toLocaleDateString()}</p>
        <p className="text-black-600 mt-2 w-96">{profile.bio ? profile.bio : 'No bio yet'}</p>
        {userTier && (
          <div className="mt-4 flex items-center">
            <img
              src={tierImages[currentTier]}
              alt={currentTier}
              className="w-8 h-8 mr-2"
            />
            <span className="text-lg font-semibold">{currentTier.charAt(0).toUpperCase() + currentTier.slice(1)} Tier</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileViewDetailsPanel;
