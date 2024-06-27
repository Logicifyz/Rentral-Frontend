import React, { useEffect, useState } from 'react';
import axios from 'axios';
import useUserStore from '../components/userStore';

const ProfileViewDetailsPanel = () => {
  const [profile, setProfile] = useState(null);
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = user.token;
        const response = await axios.get('http://localhost:3000/api/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setProfile(response.data);
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };

    fetchProfile();
  }, [user.token]); // Include user.token in the dependency array to avoid infinite re-rendering

  if (!profile) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex p-4 bg-white rounded-lg h-96 shadow">
      <div className="w-1/3">
        <div className="mb-4">
          <h1 className="text-2xl font-bold">{profile.user.firstName} {profile.user.lastName}</h1>
          <p className="text-gray-600">@{profile.user.username}</p>
        </div>
        <p className="text-gray-600">{profile.user.community}</p>
        <p className="text-gray-600">Joined {new Date(profile.user.createdAt).toLocaleDateString()}</p>
        <p className="text-black-600 mt-2 w-96">{profile.user.bio ? profile.user.bio : 'No bio yet'}</p>
      </div>
    </div>
  );
};

export default ProfileViewDetailsPanel;
