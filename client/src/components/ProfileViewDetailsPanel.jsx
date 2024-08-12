import React, { useEffect, useState } from 'react';
import axios from 'axios';
import useUserStore from '../components/userStore';
import Modal from 'react-modal';
import { useNavigate } from 'react-router-dom';
import { set } from 'date-fns';

Modal.setAppElement('#root');

const ProfileViewDetailsPanel = () => {
  const [profile, setProfile] = useState(null);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [filteredFollowers, setFilteredFollowers] = useState([]);
  const [filteredFollowing, setFilteredFollowing] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFollowersModalOpen, setIsFollowersModalOpen] = useState(false);
  const [isFollowingModalOpen, setIsFollowingModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userTier, setUserTier] = useState(null);
  const user = useUserStore((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const token = user?.token;
        if (!token) {
          throw new Error('No token found');
        }

        const profileResponse = await axios.get('http://localhost:3001/api/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setProfile(profileResponse.data.user);

        const followersResponse = await axios.get(`http://localhost:3001/api/${user.userID}/followers`);
        setFollowers(followersResponse.data);
        setFilteredFollowers(followersResponse.data);

        const followingResponse = await axios.get(`http://localhost:3001/api/${user.userID}/following`);
        setFollowing(followingResponse.data);
        setFilteredFollowing(followingResponse.data);

        setLoading(false);
      } catch (error) {
        console.error('Error fetching profile data:', error);
        setError(error.response?.data?.message || 'Failed to fetch profile data');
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
  
    fetchProfileData();
  }, [user?.token]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    if (isFollowersModalOpen) {
      setFilteredFollowers(
        followers.filter(follower =>
          follower.username.toLowerCase().includes(e.target.value.toLowerCase())
        )
      );
    } else if (isFollowingModalOpen) {
      setFilteredFollowing(
        following.filter(follow =>
          follow.username.toLowerCase().includes(e.target.value.toLowerCase())
        )
      );
    }
  };

  const handleRemove = async (userID) => {
    try {
      const token = user?.token;
      if (!token) {
        throw new Error('No token found');
      }

      await axios.delete('http://localhost:3001/api/unfollow', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        data: {
          followerID: userID,
          followedID: user.userID,
        },
      });

      // Refresh the data
      const updatedFollowersResponse = await axios.get(`http://localhost:3001/api/${user.userID}/followers`);
      setFollowers(updatedFollowersResponse.data);
      setFilteredFollowers(updatedFollowersResponse.data);

      const updatedFollowingResponse = await axios.get(`http://localhost:3001/api/${user.userID}/following`);
      setFollowing(updatedFollowingResponse.data);
      setFilteredFollowing(updatedFollowingResponse.data);

    } catch (error) {
      console.error('Error handling remove:', error);
      setError(error.response?.data?.message || 'Failed to handle remove');
    }
  };

  const handleUnfollow = async (userID) => {
    try {
      const token = user?.token;
      if (!token) {
        throw new Error('No token found');
      }

      await axios.delete('http://localhost:3001/api/unfollow', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        data: {
          followerID: user.userID,
          followedID: userID,
        },
      });

      // Refresh the data
      const updatedFollowersResponse = await axios.get(`http://localhost:3001/api/${user.userID}/followers`);
      setFollowers(updatedFollowersResponse.data);
      setFilteredFollowers(updatedFollowersResponse.data);

      const updatedFollowingResponse = await axios.get(`http://localhost:3001/api/${user.userID}/following`);
      setFollowing(updatedFollowingResponse.data);
      setFilteredFollowing(updatedFollowingResponse.data);

    } catch (error) {
      console.error('Error handling unfollow:', error);
      setError(error.response?.data?.message || 'Failed to handle unfollow');
    }
  };

  const handleNavigate = (userID) => {
    console.log('Navigating to:', userID);
    setIsFollowersModalOpen(false);
    setIsFollowingModalOpen(false);
    navigate(`/profile/${userID}`);
  };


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

        <p className="text-black-600 mt-2 w-96">{profile.bio || 'No bio yet'}</p>
        <div className="mt-4">
          <p className="text-gray-600 cursor-pointer" onClick={() => setIsFollowersModalOpen(true)}>
            Followers: {followers.length}
          </p>
          <p className="text-gray-600 cursor-pointer" onClick={() => setIsFollowingModalOpen(true)}>
            Following: {following.length}
          </p>
        </div>

      </div>

      {/* Followers Modal */}
      <Modal
        isOpen={isFollowersModalOpen}
        onRequestClose={() => setIsFollowersModalOpen(false)}
        contentLabel="Followers Modal"
        className="fixed inset-0 flex items-center justify-center z-50"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50"
      >
        <div className="bg-white rounded-lg shadow-lg w-64 h-96 overflow-y-auto p-4 relative">
          <button
            className="absolute top-2 right-2 text-gray-600 hover:text-gray-900"
            onClick={() => setIsFollowersModalOpen(false)}
          >
            &times;
          </button>
          <h2 className="text-xl font-bold mb-4">Followers</h2>
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full mb-4 p-2 border border-gray-300 rounded"
          />
          <ul>
            {filteredFollowers.map(follower => (
              <li key={follower.userID} className="flex justify-between items-center">
                <button
                  className="text-blue-500 hover:underline"
                  onClick={() => handleNavigate(follower.userID)}
                >
                  {follower.username}
                </button>
                <button
                  className="text-red-500 hover:text-red-700"
                  onClick={() => handleRemove(follower.userID)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Modal>

      {/* Following Modal */}
      <Modal
        isOpen={isFollowingModalOpen}
        onRequestClose={() => setIsFollowingModalOpen(false)}
        contentLabel="Following Modal"
        className="fixed inset-0 flex items-center justify-center z-50"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50"
      >
        <div className="bg-white rounded-lg shadow-lg w-64 h-96 overflow-y-auto p-4 relative">
          <button
            className="absolute top-2 right-2 text-gray-600 hover:text-gray-900"
            onClick={() => setIsFollowingModalOpen(false)}
          >
            &times;
          </button>
          <h2 className="text-xl font-bold mb-4">Following</h2>
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full mb-4 p-2 border border-gray-300 rounded"
          />
          <ul>
            {filteredFollowing.map(follow => (
              <li key={follow.userID} className="flex justify-between items-center">
                <button
                  className="text-blue-500 hover:underline"
                  onClick={() => handleNavigate(follow.userID)}
                >
                  {follow.username}
                </button>
                <button
                  className="text-blue-500 hover:text-blue-700"
                  onClick={() => handleUnfollow(follow.userID)}
                >
                  Unfollow
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Modal>
    </div>
  );
};

export default ProfileViewDetailsPanel;
