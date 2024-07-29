// pages/Login.jsximport React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Joi from 'joi';
import useUserStore from '../components/userStore'; // Adjust the path
import VerificationPanel from '../components/VerificationPanel'; // Import the VerificationPanel component
import PasswordForgetForm from '../components/PasswordForgetForm'; // Adjust the path

const Login = () => {
  const { register, handleSubmit, formState: { errors }, setError } = useForm();
  const navigate = useNavigate();
  const setUser = useUserStore((state) => state.setUser);
  const [showVerificationPanel, setShowVerificationPanel] = useState(false);
  const [userId, setUserId] = useState(null);
  const [showPasswordForgetForm, setShowPasswordForgetForm] = useState(false); // State to toggle password reset form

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

      const response = await axios.post('http://localhost:3001/api/users/login', data, {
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
        verified: user_info.verified
      };

      setUser(loggedInUser); // Set logged-in user using Zustand

      // Optionally, you can store user in localStorage
      localStorage.setItem('user', JSON.stringify(loggedInUser));

      console.log('Login successful:', response.data);
      console.log('User:', loggedInUser);
      console.log("user verified:", loggedInUser.verified)
      if (loggedInUser.verified) {
        navigate('/dashboard'); // Redirect to dashboard if verified
      }
      if (!loggedInUser.verified) {
        setUserId(loggedInUser.id); // Save user ID for verification
        setShowVerificationPanel(true); // Show verification panel if not verified
        console.log('User not verified, showing verification panel'); // Debug log
      }
    } catch (error) {
      if (error.isJoi) {
        // Handle Joi validation errors
        error.details.forEach(err => {
          setError(err.context.key, { message: err.message });
        });
      } else if (error.response && error.response.status === 401) {
        // Handle 401 Unauthorized (Invalid credentials) error
        setError('email', { type: 'manual', message: 'Invalid email or password.' });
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
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">Email address</label>
              <input
                id="email"
                {...register('email', { required: 'Email is required.' })}
                type="email"
                className={`appearance-none rounded-none relative block w-full px-3 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-300'} placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:z-10 sm:text-sm`}
                placeholder="Email address"
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                {...register('password', { required: 'Password is required.' })}
                type="password"
                className={`appearance-none rounded-none relative block w-full px-3 py-2 border ${errors.password || (errors.email && errors.email.type === 'manual') ? 'border-red-500' : 'border-gray-300'} placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:z-10 sm:text-sm`}
                placeholder="Password"
              />
            </div>
          </div>
          {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>}
          {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>}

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

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-[#275B3A] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
              Sign in
            </button>
          </div>
        </form>
        {showVerificationPanel && <VerificationPanel userId={userId} />}
        {showPasswordForgetForm && <PasswordForgetForm onClose={() => setShowPasswordForgetForm(false)} />} {/* Render the PasswordForgetForm component */}
      </div>
    </div>
  );
};

export default Login;
