import React, { useState, useEffect } from 'react';
import useOtherUserStore from './otheruserStore';
import axios from 'axios';

const OtherProfileViewDetailsPanel = ({ user }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const otherUser = useOtherUserStore((state) => state.otherUser);

  useEffect(() => {
    const fetchUserDetails = async () => {
      if (!user || !user.userID) return;
      try {
        setLoading(true);
        const userID = otherUser.userID;
        const response = await axios.post('http://localhost:3001/api/otherprofile', { userID });
        setProfile(response.data);
        console.log('Fetched user details:', response.data);
      } catch (error) {
        setError('Error fetching user details');
        console.error('Error fetching user details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [user]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;
  if (!profile) return <div>No user details available</div>;

  // Debugging log
  console.log('Profile CreatedAt:', profile.createdAt);

  // Convert to a valid Date object if needed
  const formattedDate = new Date(profile.createdAt).toLocaleDateString();

  // Check if the date conversion was successful
  const isValidDate = !isNaN(new Date(profile.createdAt).getTime());

  return (
    <div className="flex p-4 bg-white rounded-lg h-96 shadow">
      <div className="w-1/3">
        <div className="mb-4">
          <h1 className="text-2xl font-bold">{profile.firstName} {profile.lastName}</h1>
          <p className="text-gray-600">@{profile.username}</p>
        </div>
        <p className="text-gray-600">{profile.community}</p>
        <p className="text-gray-600">Joined {isValidDate ? formattedDate : 'Invalid Date'}</p>
        <p className="text-black-600 mt-2 w-96">{profile.bio ? profile.bio : 'No bio yet'}</p>
      </div>
    </div>
  );
};

export default OtherProfileViewDetailsPanel;
