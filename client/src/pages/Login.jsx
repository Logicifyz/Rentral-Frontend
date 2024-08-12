// Login.jsx
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Joi from 'joi';
import useUserStore from '../components/userStore'; // Adjust the path
import VerificationPanel from '../components/VerificationPanel'; // Import the VerificationPanel component
import SendPasswordResetEmail from '../components/SendPasswordResetEmail'; // Import the SendPasswordResetEmail component

const Login = () => {
  const { register, handleSubmit, formState: { errors }, setError } = useForm();
  const navigate = useNavigate();
  const setUser = useUserStore((state) => state.setUser);
  const setHeaderVisible = useUserStore((state) => state.setHeaderVisible); // Get setHeaderVisible from userStore
  const [showVerificationPanel, setShowVerificationPanel] = useState(false);
  const [userId, setUserId] = useState(null);
  const [showPasswordForgetForm, setShowPasswordForgetForm] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [generalError, setGeneralError] = useState(null);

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

  const onSubmit = async (data) => {
    try {
      data = await LoginSchema.validateAsync(data, { abortEarly: false });

      const response = await axios.post('http://localhost:3001/api/login', data, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const { token, user: user_info } = response.data;

      const loggedInUser = {
        token,
        userID: user_info.userID,
        email: user_info.email,
        name: user_info.username,
        role: user_info.role,
        verified: user_info.verified,
        activation: user_info.activation
      };

      setUser(loggedInUser);

      localStorage.setItem('user', JSON.stringify(loggedInUser));
      
      console.log('Login successful:', response.data);
      console.log('User:', loggedInUser);

      if (loggedInUser.verified) {
        navigate('/staffonly');
      } else {
        setUserId(loggedInUser.userID);
        setShowVerificationPanel(true);
        setHeaderVisible(false); // Hide the header
        console.log('User not verified, showing verification panel');
        console.log('User Activation', loggedInUser.activation)
      }
    } catch (error) {
      setGeneralError(null); // Reset general error message on new submit

      if (error.isJoi) {
        error.details.forEach(err => {
          setError(err.context.key, { message: err.message });
        });
      } else if (error.response) {
        if (error.response.status === 401) {
          setGeneralError('Invalid email or password.');
        } else if (error.response.status === 403) {
          if (error.response.data.message === 'User account has been deactivated') {
            setGeneralError('Your account has been deactivated.');
          } else {
            setGeneralError('Your account is locked. Please try again in 1 minute.');
          }
        } else {
          setGeneralError('An error occurred. Please try again later.');
          console.error('Server responded with error:', error.response.data);
        }
      } else if (error.request) {
        setGeneralError('No response received from the server. Please try again later.');
        console.error('No response received from server:', error.request);
      } else {
        setGeneralError('Error setting up request. Please try again later.');
        console.error('Error setting up request:', error.message);
      }
    }
  };

  useEffect(() => {
    if (showVerificationPanel) {
      setHeaderVisible(false);
    } else {
      setHeaderVisible(true);
    }
  }, [showVerificationPanel, setHeaderVisible]);

  return (
    <>
      {!showVerificationPanel && (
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
                    {...register('email', { required: 'Email is required.' })}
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
                    {...register('password', { required: 'Password is required.' })}
                    type={passwordVisible ? "text" : "password"}
                    className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600"
                    onClick={() => setPasswordVisible(!passwordVisible)}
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
                    onClick={() => setShowPasswordForgetForm(true)}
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
            {showPasswordForgetForm && <SendPasswordResetEmail onClose={() => setShowPasswordForgetForm(false)} />}
          </div>
        </div>
      )}
      {showVerificationPanel && <VerificationPanel userId={userId} />}
    </>
  );
};

export default Login;
