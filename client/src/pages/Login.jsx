import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Joi from 'joi';
import useUserStore from '../components/userStore'; // Adjust the path
import VerificationPanel from '../components/VerificationPanel'; // Import the VerificationPanel component
import SendPasswordResetEmail from '../components/SendPasswordResetEmail'; // Import the SendPasswordResetEmail component

const Login = () => {
  // Initialize react-hook-form for form handling
  const { register, handleSubmit, formState: { errors }, setError } = useForm();
  const navigate = useNavigate(); // Hook to programmatically navigate
  const setUser = useUserStore((state) => state.setUser); // Zustand store to manage user state

  // State variables for UI elements
  const [showVerificationPanel, setShowVerificationPanel] = useState(false); // State to show/hide verification panel
  const [userId, setUserId] = useState(null); // State to store user ID for verification
  const [showPasswordForgetForm, setShowPasswordForgetForm] = useState(false); // State to toggle password reset form
  const [passwordVisible, setPasswordVisible] = useState(false); // State to toggle password visibility
  const [generalError, setGeneralError] = useState(null); // State to store general error messages

  // Define the validation schema using Joi
  const LoginSchema = Joi.object({
    email: Joi.string().email({ tlds: { allow: false } }).required().messages({
      'string.email': 'Email must be a valid email address.',
      'any.required': 'Email is required.'
    }),
    password: Joi.string().min(8).required().messages({
      'string.empty': 'Password is required.',
      'string.min': 'Password must be at least 8 characters long.'
    }),
  });

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      // Validate the data against the Joi schema
      data = await LoginSchema.validateAsync(data, { abortEarly: false });

      // Make an API request to the login endpoint
      const response = await axios.post('http://localhost:3001/api/users/login', data, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      // Destructure the response data
      const { token, user: user_info } = response.data;

      // Create a user object with the received data
      const loggedInUser = {
        token,
        userID: user_info.userID,
        email: user_info.email,
        name: user_info.username,
        role: user_info.role,
        verified: user_info.verified
      };

      // Set the user state in Zustand
      setUser(loggedInUser);

      // Optionally, store the user in localStorage
      localStorage.setItem('user', JSON.stringify(loggedInUser));

      // Debug logs
      console.log('Login successful:', response.data);
      console.log('User:', loggedInUser);
      console.log("user verified:", loggedInUser.verified);

      // Redirect to dashboard if verified, otherwise show verification panel
      if (loggedInUser.verified) {
        navigate('/staffonly'); // Redirect to dashboard if verified
      }
      if (!loggedInUser.verified) {
        setUserId(loggedInUser.id); // Save user ID for verification
        setShowVerificationPanel(true); // Show verification panel if not verified
        console.log('User not verified, showing verification panel'); // Debug log
      }
    } catch (error) {
      setGeneralError(null); // Reset general error message on new submit

      // Handle different types of errors
      if (error.isJoi) {
        // Handle Joi validation errors
        error.details.forEach(err => {
          setError(err.context.key, { message: err.message });
        });
      } else if (error.response && error.response.status === 401) {
        // Handle 401 Unauthorized (Invalid credentials) error
        setGeneralError('Invalid email or password.');
      } else if (error.response && error.response.status === 403) {
        // Handle account locked error (using status code 423 Locked)
        setGeneralError('Your account is locked. Please try again later.');
      } else if (error.response) {
        // Handle other server response errors
        console.error('Server responded with error:', error.response.data);
      } else if (error.request) {
        // Handle no response from server
        console.error('No response received from server:', error.request);
      } else {
        // Handle other errors
        console.error('Error setting up request:', error.message);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg overflow-hidden space-y-8 p-10">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Sign in to your account</h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div className="relative">
              <label htmlFor="email" className="sr-only">Email address</label>
              <input
                id="email"
                {...register('email', { required: 'Email is required.' })} // Register input with react-hook-form
                type="email"
                className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter your email"
              />
              {errors.email && <p className="absolute text-sm text-red-600 mt-1">{errors.email.message}</p>}
            </div>
            <div className="relative">
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                {...register('password', { required: 'Password is required.' })} // Register input with react-hook-form
                type={passwordVisible ? "text" : "password"} // Toggle password visibility
                className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter your password"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600"
                onClick={() => setPasswordVisible(!passwordVisible)} // Toggle password visibility
              >
                <img
                  src={passwordVisible ? '/show.png' : '/hide.png'}
                  alt={passwordVisible ? 'Hide password' : 'Show password'}
                  className="h-5 w-5"
                />
              </button>
              {errors.password && <p className="absolute text-sm text-red-600 mt-1">{errors.password.message}</p>}
            </div>
          </div>

          {/* General error message section */}
          {generalError && <p className="text-sm text-red-600 mt-4">{generalError}</p>}

          <div className="flex items-center justify-between">
            <div className="text-sm">
              <button
                type="button"
                onClick={() => setShowPasswordForgetForm(true)} // Show the password reset form on click
                className="font-medium text-red-600 hover:text-red-500"
              >
                Forgot your password?
              </button>
            </div>
            <div className="text-sm">
              <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
                Don't have an account?
              </Link>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-[#275B3A] focus:outline-none"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => navigate('/')} 
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-gray-400 focus:outline-none"
            >
              Cancel
            </button>
          </div>
        </form>
        {showVerificationPanel && <VerificationPanel userId={userId} />}
        {showPasswordForgetForm && <SendPasswordResetEmail onClose={() => setShowPasswordForgetForm(false)} />} {/* Render the SendPasswordResetEmail component */}
      </div>
    </div>
  );
};

export default Login;
