import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import useUserStore from './userStore'; // Adjust the import according to your project structure
import Joi from 'joi';
import ImageUploadPanel from './ImageUploadPanel';
import { communityOptions } from './communityOptions'; // Import community options

const EditProfile = () => {
  const { register, handleSubmit, formState: { errors }, setError: setFormError } = useForm(); // Rename setError to setFormError or similar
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
  const updateUser = useUserStore((state) => state.updateUser);

  const profileSchema = Joi.object({
    email: Joi.string().email({ tlds: { allow: false } }).required().messages({
      'string.email': 'Email must be a valid email address.',
      'any.required': 'Email is required.'
    }),
    username: Joi.string().alphanum().min(3).max(30).required().messages({
      'string.empty': 'Username is required.',
      'string.alphanum': 'Username must only contain alpha-numeric characters.',
      'string.min': 'Username must be at least 3 characters long.',
      'string.max': 'Username must be at most 30 characters long.'
    }),
    firstName: Joi.string().max(50).required().messages({
      'string.empty': 'First name is required.',
      'string.max': 'First name must be at most 50 characters long.'
    }),
    lastName: Joi.string().max(50).required().messages({
      'string.empty': 'Last name is required.',
      'string.max': 'Last name must be at most 50 characters long.'
    }),
    gender: Joi.string().valid('male', 'female', 'other').required().messages({
      'any.only': 'Gender must be one of [male, female, other].',
      'any.required': 'Gender is required.'
    }),
    birthdate: Joi.date().iso().required().messages({
      'date.base': 'Birthdate must be a valid date.',
      'any.required': 'Birthdate is required.'
    }),
    community: Joi.string().max(50).required().messages({
      'string.empty': 'Community is required.',
      'string.max': 'Community must be at most 50 characters long.'
    }),
    phoneNumber: Joi.string().min(8).max(15).required().messages({
      'string.empty': 'Phone number is required.',
      'string.min': 'Phone number must be at least 8 digits long.',
      'string.max': 'Phone number must be at most 15 characters long.'
    }),
    bio: Joi.string().max(200).optional().allow("").messages({
      'string.max': 'Bio must be at most 200 characters long.'
    })
  });

  const fetchProfile = useCallback(async () => {
    try {

      const token = user.token;
      const response = await axios.get('http://localhost:3001/api/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log("Fetched Response From DB: ", response.data.user)
      setProfile(response.data.user);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  }, [user.token]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const checkIfExists = async (field, value, userID) => {
    try {
        const response = await axios.post('http://localhost:3001/api/check-existence', { field, value, userID });
        return response.data.exists;
    } catch (error) {
        console.error(`Error checking ${field}:`, error);
        return false;
    }
};

  const onSubmit = async (data) => {
    try {
     const token = user.token;  
      const updatedProfile = {
        email: data.email,
        username: data.username,
        firstName: data.firstName,
        lastName: data.lastName,
        gender: data.gender,
        birthdate: data.birthdate,
        community: data.community,
        phoneNumber: data.phoneNumber,
        bio: data.bio
      };
  
      await profileSchema.validateAsync(updatedProfile, { abortEarly: false });

      const usernameExists = await checkIfExists('username', data.username,user.userID);
      const emailExists = await checkIfExists('email', data.email,user.userID);

      if (usernameExists) {
        setFormError('username', { type: 'manual', message: 'Username already exists.' });
        return;
      }

      if (emailExists) {
        setFormError('email', { type: 'manual', message: 'Email already exists.' });
        return;
      }

      const dataToSend = {
        ...updatedProfile,
        userID: user.userID
      };
  
      const response = await axios.put('http://localhost:3001/api/profile', dataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const { token: newToken, user: user_info } = response.data;
      localStorage.setItem('token', token);
      
      console.log("Saved Info From Update: ",user_info);
      setIsEditing(false);

      const updateUserStore = {
        token,
        userID: user_info.userID,
        email: user_info.email,
        name: user_info.username,
        role: user_info.role,
        verified: user_info.verified
      };  
      // Update the user information in the store
      updateUser(updateUserStore);
      window.location.reload();
    } 
    catch (error) {
      if (error.isJoi) {
        const errorMessages = error.details.reduce((acc, curr) => {
          acc[curr.context.key] = curr.message;
          return acc;
        }, {});
        console.error('Validation error:', errorMessages);
  
        // Set errors using setFormError from react-hook-form
        Object.keys(errorMessages).forEach(field => {
          setFormError(field, { type: 'manual', message: errorMessages[field] });
        });
      } else if (error.response) {
        console.error('Server responded with error:', error.response.data);
      } else if (error.request) {
        console.error('No response received from server:', error.request);
      } else {
        console.error('Error setting up request:', error.message);
      }
      console.error('Full error object:', error);
    }
  };
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="flex flex-col md:flex-row p-6">
      {!isEditing ? (
        <div className="w-full bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-3">Edit Profile</h2>
          <ImageUploadPanel />
          <hr className="border-t border-gray-300 mb-4" />
          <div className="flex flex-wrap -mx-4">
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Username</h3>
              <p className="text-gray-600">{profile.username}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Name</h3>
              <p className="text-gray-600">{profile.firstName} {profile.lastName}</p>
            </div>
            <div className="w-full px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Bio</h3>
              <p className="text-gray-600">{profile.bio}</p>
            </div>
            <div className="w-full px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Community</h3>
              <p className="text-gray-600">{profile.community}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Email</h3>
              <p className="text-gray-600">{profile.email}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Phone Number</h3>
              <p className="text-gray-600">{profile.phoneNumber}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Gender</h3>
              <p className="text-gray-600">{profile.gender}</p>
            </div>
            <div className="w-full md:w-1/2 px-4 mb-4">
              <h3 className="text-lg font-medium text-gray-700">Birthdate</h3>
              <p className="text-gray-600">{new Date(profile.birthdate).toLocaleDateString()}</p>
            </div>
          </div>
          <button
            onClick={() => setIsEditing(true)}
            className="mt-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-700"
          >
            Edit
          </button>
        </div>
      ) : (
        <div className="w-full bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-3">Edit Profile</h2>
          <hr className="border-t border-gray-300 mb-4" />
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-wrap -mx-4">
              <div className="w-full md:w-1/2 px-4 mb-4">
                <label className="block text-gray-700">Username</label>
                <input
                  {...register('username')}
                  className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  defaultValue={profile.username}
                />
                {errors.username && (
                  <p className="text-red-500 text-sm mt-2">{errors.username.message}</p>
                )}
              </div>
              <div className="w-full md:w-1/2 px-4 mb-4">
                <label className="block text-gray-700">First Name</label>
                <input
                  {...register('firstName')}
                  className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  defaultValue={profile.firstName}
                />
                {errors.firstName && (
                  <p className="text-red-500 text-sm mt-2">{errors.firstName.message}</p>
                )}
              </div>
              <div className="w-full md:w-1/2 px-4 mb-4">
                <label className="block text-gray-700">Last Name</label>
                <input
                  {...register('lastName')}
                  className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  defaultValue={profile.lastName}
                />
                {errors.lastName && (
                  <p className="text-red-500 text-sm mt-2">{errors.lastName.message}</p>
                )}
              </div>
              <div className="w-full px-4 mb-4">
                <label className="block text-gray-700">Bio</label>
                <textarea
                  {...register('bio')}
                  className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  defaultValue={profile.bio}
                />
                {errors.bio && (
                  <p className="text-red-500 text-sm mt-2">{errors.bio.message}</p>
                )}
              </div>
              <div className="w-full px-4 mb-4">
                <label className="block text-gray-700">Community</label>
                <select
                  {...register('community')}
                  className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  defaultValue={profile.community}
                >
                  <option value="">Select Community</option>
                  {communityOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.community && (
                  <p className="text-red-500 text-sm mt-2">{errors.community.message}</p>
                )}
              </div>
              <div className="w-full md:w-1/2 px-4 mb-4">
                <label className="block text-gray-700">Email</label>
                <input
                  {...register('email')}
                  className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  defaultValue={profile.email}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-2">{errors.email.message}</p>
                )}
              </div>
              <div className="w-full md:w-1/2 px-4 mb-4">
                <label className="block text-gray-700">Phone Number</label>
                <input
                  {...register('phoneNumber')}
                  className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  defaultValue={profile.phoneNumber}
                />
                {errors.phoneNumber && (
                  <p className="text-red-500 text-sm mt-2">{errors.phoneNumber.message}</p>
                )}
              </div>
              <div className="w-full md:w-1/2 px-4 mb-4">
                <label className="block text-gray-700">Gender</label>
                <select
                  {...register('gender')}
                  className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  defaultValue={profile.gender}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                {errors.gender && (
                  <p className="text-red-500 text-sm mt-2">{errors.gender.message}</p>
                )}
              </div>
              <div className="w-full md:w-1/2 px-4 mb-4">
                <label className="block text-gray-700">Birthdate</label>
                <input
                  {...register('birthdate')}
                  type="date"
                  className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  defaultValue={new Date(profile.birthdate).toISOString().split('T')[0]}
                />
                {errors.birthdate && (
                  <p className="text-red-500 text-sm mt-2">{errors.birthdate.message}</p>
                )}
              </div>
            </div>
            <button
              type="submit"
              className="mt-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-700"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="mt-4 ml-4 bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-700"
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
