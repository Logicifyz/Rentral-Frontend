import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useOtherUserStore from './otheruserStore';
import useUserStore from './userStore';
import Modal from 'react-modal';
import { useNavigate } from 'react-router-dom';

Modal.setAppElement('#root');

const OtherProfileViewDetailsPanel = ({ user }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFollowersModalOpen, setIsFollowersModalOpen] = useState(false);
  const [isFollowingModalOpen, setIsFollowingModalOpen] = useState(false);
  const otherUser = useOtherUserStore((state) => state.otherUser);
  const currentUser = useUserStore((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserDetails = async () => {
      if (!user || !user.userID) return;
      try {
        setLoading(true);
        const userID = user.userID;
        const response = await axios.post('http://localhost:3001/api/otherprofile', { userID });
        setProfile(response.data);

        if (currentUser) {
          // Check if the current user is following this profile
          const followResponse = await axios.get(`http://localhost:3001/api/${currentUser.userID}/following`);
          setIsFollowing(followResponse.data.some(followed => followed.userID === userID));
        }

        // Fetch followers and following for this user
        const followersResponse = await axios.get(`http://localhost:3001/api/${userID}/followers`);
        setFollowers(followersResponse.data);

        const followingResponse = await axios.get(`http://localhost:3001/api/${userID}/following`);
        setFollowing(followingResponse.data);

      } catch (error) {
        setError('Error fetching user details');
        console.error('Error fetching user details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [user, currentUser?.userID]);

  const handleFollowUnfollow = async () => {
    try {
      if (isFollowing) {
        await axios.delete('http://localhost:3001/api/unfollow', {
          data: { followerID: currentUser.userID, followedID: user.userID }
        });
        setIsFollowing(false);
      } else {
        await axios.post('http://localhost:3001/api/follow', {
          followerID: currentUser.userID,
          followedID: user.userID
        });
        setIsFollowing(true);
      }
    } catch (error) {
      setError('Error updating follow status');
      console.error('Error updating follow status:', error);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleNavigate = (userID) => {
    setIsFollowersModalOpen(false);
    setIsFollowingModalOpen(false);
    navigate(`/profile/${userID}`);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;
  if (!profile) return <div>No user details available</div>;

  const formattedDate = new Date(profile.createdAt).toLocaleDateString();
  const isValidDate = !isNaN(new Date(profile.createdAt).getTime());
  const isCurrentUserProfile = currentUser && profile.userID === currentUser.userID;

  return (
    <div className="flex p-4 bg-white rounded-lg h-96 shadow">
      <div className="w-2/3">
        <div className="mb-4">
          <h1 className="text-2xl font-bold">{profile.firstName} {profile.lastName}</h1>
          <p className="text-gray-600">@{profile.username}</p>
        </div>
        <p className="text-gray-600">{profile.community}</p>
        <p className="text-gray-600">Joined {isValidDate ? formattedDate : 'Invalid Date'}</p>
        <p className="text-black-600 mt-2 w-96">{profile.bio ? profile.bio : 'No bio yet'}</p>
        {!isCurrentUserProfile && currentUser && (
          <button
            onClick={handleFollowUnfollow}
            className={`mt-4 px-4 py-2 rounded ${isFollowing ? 'bg-red-500' : 'bg-blue-500'} text-white`}
          >
            {isFollowing ? 'Unfollow' : 'Follow'}
          </button>
        )}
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
            {followers
              .filter(follower => follower.username.toLowerCase().includes(searchTerm.toLowerCase()))
              .map(follower => (
                <li key={follower.userID} className="flex justify-between items-center">
                  <button
                    className="text-blue-500 hover:underline"
                    onClick={() => handleNavigate(follower.userID)}
                  >
                    {follower.username}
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
            {following
              .filter(follow => follow.username.toLowerCase().includes(searchTerm.toLowerCase()))
              .map(follow => (
                <li key={follow.userID} className="flex justify-between items-center">
                  <button
                    className="text-blue-500 hover:underline"
                    onClick={() => handleNavigate(follow.userID)}
                  >
                    {follow.username}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      </Modal>
    </div>
  );
};

export default OtherProfileViewDetailsPanel;
