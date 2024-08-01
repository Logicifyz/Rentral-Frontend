import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const PasswordResetForm = () => {
  const { register, handleSubmit, formState: { errors }, setError, watch } = useForm();
  const { resetToken } = useParams();
  const navigate = useNavigate();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [tokenError, setTokenError] = useState('');
  const [successMessage, setSuccessMessage] = useState(''); // State for success message
  const newPassword = watch("newPassword", "");

  const onSubmit = async (data) => {
    try {
      await axios.post(`http://localhost:3001/api/resetpassword`, {
        token: resetToken,
        newPassword: data.newPassword,
      });
      setSuccessMessage('Password reset successfully. Redirecting to login page...');
      // Wait for 3 seconds before redirecting
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error) {
      if (error.response && error.response.data) {
        if (error.response.data.message === 'Invalid or expired reset token') {
          setTokenError('Invalid or expired reset token. Please request a new password reset.');
        } else {
          setTokenError('Failed to reset password. Please try again.');
        }
      } else {
        setTokenError('An unexpected error occurred. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg overflow-hidden space-y-8 p-10">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Reset your password</h2>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div className="relative">
              <label htmlFor="newPassword" className="sr-only">New Password</label>
              <input
                id="newPassword"
                {...register('newPassword', { required: 'New password is required.', minLength: { value: 8, message: 'Password must be at least 8 characters long.' } })}
                type={showNewPassword ? "text" : "password"}
                className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.newPassword ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter your new password"
              />
              <button type="button" className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600" onClick={() => setShowNewPassword(!showNewPassword)}>
                <img src={showNewPassword ? '/show.png' : '/hide.png'} alt={showNewPassword ? 'Hide password' : 'Show password'} className="h-5 w-5" />
              </button>
              {errors.newPassword && <p className="absolute text-sm text-red-600 mt-1">{errors.newPassword.message}</p>}
            </div>
            <div className="relative">
              <label htmlFor="confirmPassword" className="sr-only">Confirm Password</label>
              <input
                id="confirmPassword"
                {...register('confirmPassword', { required: 'Confirm password is required.', validate: value => value === newPassword || 'Passwords do not match.' })}
                type={showConfirmPassword ? "text" : "password"}
                className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Confirm your new password"
              />
              <button type="button" className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                <img src={showConfirmPassword ? '/show.png' : '/hide.png'} alt={showConfirmPassword ? 'Hide password' : 'Show password'} className="h-5 w-5" />
              </button>
              {errors.confirmPassword && <p className="absolute text-sm text-red-600 mt-1">{errors.confirmPassword.message}</p>}
            </div>
          </div>
          {tokenError && (
            <p className="text-sm text-red-600 mt-1">{tokenError}</p>
          )}
          {successMessage && (
            <p className="text-sm text-green-600 mt-1">{successMessage}</p>
          )}
          <div className="flex space-x-4">
            <button type="submit" className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-[#275B3A] focus:outline-none">
              Reset Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PasswordResetForm;
