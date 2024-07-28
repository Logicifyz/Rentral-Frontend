import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import useUserStore from './userStore'; // Adjust the import according to your project structure
import Joi from 'joi';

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

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        console.log(user)
        const token = user.token;
        console.log("Fetching User Token:", user.token)
        const response = await axios.get('http://localhost:3000/api/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setProfile(response.data.user); // Set the entire response.data object to profile state
      } catch (error) {
        console.error('Error fetching profile:', error);
        setError('Failed to fetch profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user.token]);

    const fetchProfile = useCallback(async () => {
    try {
      const token = user.token;
      const response = await axios.get('http://localhost:3000/api/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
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


  const onSubmit = async (data) => {
    try {
      const token = user.token;
      console.log('Token:', token); // Check if the token is correct
  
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
      const dataToSend = {
        ...updatedProfile,
        userID: user.userID
      };
  
  
      const response = await axios.put('http://localhost:3000/api/profile', dataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const { token: newtoken, user: user_info } = response.data;
      console.log("tokentokentoken",token)
      localStorage.setItem('token', token);
      
      console.log(user_info)
      console.log('Profile updated successfully:', user_info);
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
      await fetchProfile(); // Fetch profile again after updating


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
              <h3 className="text-lg font-medium text-gray-700">Birthday</h3>
              <p className="text-gray-600">{profile.birthdate}</p>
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
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-4">
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                id="username"
                defaultValue={profile.username}
                {...register('username', {
                  required: 'Username is required.',
                  minLength: {
                    value: 3,
                    message: 'Username must be at least 3 characters long.'
                  },
                  maxLength: {
                    value: 30,
                    message: 'Username must be at most 30 characters long.'
                  }
                })}
                className={`w-full border border-gray-300 rounded-md px-3 py-2 ${errors.username ? 'border-red-500' : ''}`}
              />
              {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>}
            </div>
            <div className="mb-4">
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                type="text"
                id="firstName"
                defaultValue={profile.firstName}
                {...register('firstName', {
                  required: 'First name is required.',
                  maxLength: {
                    value: 50,
                    message: 'First name must be at most 50 characters long.'
                  }
                })}
                className={`w-full border border-gray-300 rounded-md px-3 py-2 ${errors.firstName ? 'border-red-500' : ''}`}
              />
              {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>}
            </div>
            <div className="mb-4">
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                type="text"
                id="lastName"
                defaultValue={profile.lastName}
                {...register('lastName', {
                  required: 'Last name is required.',
                  maxLength: {
                    value: 50,
                    message: 'Last name must be at most 50 characters long.'
                  }
                })}
                className={`w-full border border-gray-300 rounded-md px-3 py-2 ${errors.lastName ? 'border-red-500' : ''}`}
              />
              {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>}
            </div>
            <div className="mb-4">
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                Bio
              </label>
              <textarea
                id="bio"
                defaultValue={profile.bio}
                {...register('bio', {
                  maxLength: {
                    value: 200,
                    message: 'Bio must be at most 200 characters long.'
                  }
                })}
                className={`w-full border border-gray-300 rounded-md px-3 py-2 ${errors.bio ? 'border-red-500' : ''}`}
                rows={3}
              />
              {errors.bio && <p className="text-red-500 text-sm mt-1">{errors.bio.message}</p>}
            </div>
            <div className="mb-4">
              <label htmlFor="community" className="block text-sm font-medium text-gray-700 mb-1">
                Community
              </label>
              <input
                type="text"
                id="community"
                defaultValue={profile.community}
                {...register('community', {
                  required: 'Community is required.',
                  maxLength: {
                    value: 50,
                    message: 'Community must be at most 50 characters long.'
                  }
                })}
                className={`w-full border border-gray-300 rounded-md px-3 py-2 ${errors.community ? 'border-red-500' : ''}`}
              />
              {errors.community && <p className="text-red-500 text-sm mt-1">{errors.community.message}</p>}
            </div>
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                defaultValue={profile.email}
                {...register('email', {
                  required: 'Email is required.',
                  pattern: {
                    value: /\S+@\S+\.\S+/,
                    message: 'Email must be a valid email address.'
                  }
                })}
                className={`w-full border border-gray-300 rounded-md px-3 py-2 ${errors.email ? 'border-red-500' : ''}`}
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
            </div>
            <div className="mb-4">
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                id="phoneNumber"
                defaultValue={profile.phoneNumber}
                {...register('phoneNumber', {
                  required: 'Phone number is required.',
                  maxLength: {
                    value: 15,
                    message: 'Phone number must be at most 15 characters long.'
                  }
                })}
                className={`w-full border border-gray-300 rounded-md px-3 py-2 ${errors.phoneNumber ? 'border-red-500' : ''}`}
              />
              {errors.phoneNumber && <p className="text-red-500 text-sm mt-1">{errors.phoneNumber.message}</p>}
            </div>
            <div className="mb-4">
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                Gender
              </label>
              <select
                id="gender"
                defaultValue={profile.gender}
                {...register('gender', {
                  required: 'Gender is required.'
                })}
                className={`w-full border border-gray-300 rounded-md px-3 py-2 ${errors.gender ? 'border-red-500' : ''}`}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.gender && <p className="text-red-500 text-sm mt-1">{errors.gender.message}</p>}
            </div>
            <div className="mb-4">
              <label htmlFor="birthdate" className="block text-sm font-medium text-gray-700 mb-1">
                Birthday
              </label>
              <input
                type="date"
                id="birthdate"
                defaultValue={profile.birthdate}
                {...register('birthdate', {
                  required: 'Birthdate is required.'
                })}
                className={`w-full border border-gray-300 rounded-md px-3 py-2 ${errors.birthdate ? 'border-red-500' : ''}`}
              />
              {errors.birthdate && <p className="text-red-500 text-sm mt-1">{errors.birthdate.message}</p>}
            </div>
            <div className="flex">
              <button type="submit" className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 mr-2">
                Save Changes
              </button>
              <button
                type="button"
                className="bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EditProfile;
