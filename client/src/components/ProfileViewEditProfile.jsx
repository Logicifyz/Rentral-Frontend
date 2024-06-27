import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useUserStore from './userStore'; // Adjust the import according to your project structure

const EditProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    username: '',
    firstName: '',
    lastName: '',
    bio: '',
    community: '',
    email: '',
    phoneNumber: '',
    gender: '',
    birthdate: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = user.token;
        console.log('Token:', token);
        const response = await axios.get('http://localhost:3000/api/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setProfile(response.data); // Set the entire response.data object to profile state
        console.log('Fetched profile:', response.data); 
      } catch (error) {
        console.error('Error fetching profile:', error);
        setError('Failed to fetch profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user.token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const token = user.token;
      console.log('Token:', token);

      const gooddata = {
        email: profile.user.email,
        username: profile.user.username,
        firstName: profile.user.firstName,
        lastName: profile.user.lastName,
        gender: profile.user.gender,
        birthdate: profile.user.birthdate,
        community: profile.user.community,
        phoneNumber: profile.user.phoneNumber,
        bio: profile.user.bio
      }
      console.log(gooddata)
      const response = await axios.put('http://localhost:3000/api/profile', gooddata,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log('Profile updated successfully:', response.data);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error.message);
      // Handle errors (e.g., display error message to the user)
    }
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    profile.user[id] = value; // Update the profile state with the new value
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="flex flex-col md:flex-row p-6">
      {!isEditing ? (
        <div className="w-full bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-3">Edit Profile</h2>
          <hr className="border-t border-gray-300 mb-4" />
          <div className="flex flex-wrap -mx-4">
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Username:</h3>
              <p className="text-gray-600">{profile.user.username}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Name</h3>
              <p className="text-gray-600">{profile.user.firstName} {profile.user.lastName}</p>
            </div>
            <div className="w-full px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Bio</h3>
              <p className="text-gray-600">{profile.user.bio}</p>
            </div>
            <div className="w-full px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Community</h3>
              <p className="text-gray-600">{profile.user.community}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Email</h3>
              <p className="text-gray-600">{profile.user.email}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Phone Number</h3>
              <p className="text-gray-600">{profile.user.phoneNumber}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Gender</h3>
              <p className="text-gray-600">{profile.user.gender}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Birthday</h3>
              <p className="text-gray-600">{profile.user.birthdate}</p>
            </div>
          </div>
          <button
            className="mt-4 bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600"
            onClick={() => setIsEditing(true)}
          >
            Update Details
          </button>
        </div>
      ) : (
        <div className="w-full bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-3">Edit Profile</h2>
          <hr className="border-t border-gray-300 mb-4" />
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                id="username"
                defaultValue={profile.user.username} // Use defaultValue instead of value
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                type="text"
                id="firstName"
                defaultValue={profile.user.firstName} // Use defaultValue instead of value
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                type="text"
                id="lastName"
                defaultValue={profile.user.lastName} // Use defaultValue instead of value
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                Bio
              </label>
              <textarea
                id="bio"
                defaultValue={profile.user.bio} // Use defaultValue instead of value
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                rows={3}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="community" className="block text-sm font-medium text-gray-700 mb-1">
                Community
              </label>
              <input
                type="text"
                id="community"
                defaultValue={profile.user.community} // Use defaultValue instead of value
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                defaultValue={profile.user.email} // Use defaultValue instead of value
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                id="phoneNumber"
                defaultValue={profile.user.phoneNumber} // Use defaultValue instead of value
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                Gender
              </label>
              <select
                id="gender"
                defaultValue={profile.user.gender} // Use defaultValue instead of value
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="birthdate" className="block text-sm font-medium text-gray-700 mb-1">
                Birthday
              </label>
              <input
                type="date"
                id="birthdate"
                defaultValue={profile.user.birthdate} // Use defaultValue instead of value
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <button type="submit" className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600">
              Save Changes
            </button>
            <button
              type="button"
              className="ml-4 bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default EditProfile;
