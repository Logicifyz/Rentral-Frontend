import React, { useEffect, useState } from 'react';
import axios from 'axios';
import useUserStore from '../components/userStore'; // Adjust import based on actual file structure

const ProfileViewDetailsPanel = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        console.log(user)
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

    fetchProfile();
  }, [user?.token]); // Include user?.token in the dependency array

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!profile) {
    return <div>No profile data available</div>;
  }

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
      </div>
    </div>
  );
};

export default ProfileViewDetailsPanel;
