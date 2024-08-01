import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';

const SendPasswordResetEmail = ({ onClose }) => {
  const { register, handleSubmit, formState: { errors }, setError } = useForm();
  const [emailSent, setEmailSent] = useState(false); // State for email sent status

  const onSubmit = async (data) => {
    try {
      // Submit email to get reset token
      await axios.post('http://localhost:3001/api/forgotpassword', { email: data.email });
      setEmailSent(true); // Set emailSent to true when email is successfully sent
    } catch (error) {
      console.error('Error:', error);
      setError('email', { type: 'manual', message: 'Failed to send password reset email.' });
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
      <div className="bg-white p-6 rounded-md shadow-md w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-center">Forgot Password</h2>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email address</label>
            <input
              id="email"
              {...register('email', { required: 'Email is required.' })}
              type="email"
              className={`mt-1 block w-full px-3 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
            />
            {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>}
            {emailSent && !errors.email && <p className="mt-2 text-sm text-green-600">Email sent successfully. Please check your inbox.</p>}
          </div>
          <div className="mt-4 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-md focus:outline-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#275B3A] text-white py-2 px-4 rounded-md focus:outline-none"
            >
              Send Reset Email
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SendPasswordResetEmail;
