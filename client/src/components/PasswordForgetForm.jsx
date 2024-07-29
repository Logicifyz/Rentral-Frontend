import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';

const PasswordForgetForm = ({ onClose }) => {
  const { register, handleSubmit, formState: { errors }, setError, watch } = useForm();
  const [step, setStep] = useState(1); // Step 1: Email, Step 2: Code, Step 3: Password
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [emailSent, setEmailSent] = useState(false); // New state for email sent status
  const [showNewPassword, setShowNewPassword] = useState(false); // State for toggling new password visibility
  const [showConfirmPassword, setShowConfirmPassword] = useState(false); // State for toggling confirm password visibility
  const newPassword = watch('newPassword');

  const onSubmit = async (data) => {
    try {
      switch (step) {
        case 1:
          // Step 1: Submit email to get verification code
          setEmail(data.email);
          await axios.post('http://localhost:3001/api/forgotpassword', { email: data.email });
          setEmailSent(true); // Set emailSent to true when email is successfully sent
          setStep(2);
          break;
        case 2:
          // Step 2: Submit verification code to confirm
          setVerificationCode(data.code);
          await axios.post('http://localhost:3001/api/verifyresetcode', { email, code: data.code });
          setStep(3);
          break;
        case 3:
          // Step 3: Submit new password and confirmation
          await axios.post('http://localhost:3001/api/resetpassword', {
            email,
            newPassword: data.newPassword,
            confirmPassword: data.confirmPassword,
            verificationCode
          });
          alert('Password reset successfully.');
          onClose();
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Error:', error);
      switch (step) {
        case 1:
          setError('email', { type: 'manual', message: 'Failed to send password reset email.' });
          break;
        case 2:
          setError('code', { type: 'manual', message: 'Verification code is incorrect or expired.' });
          break;
        case 3:
          setError('confirmPassword', { type: 'manual', message: 'Failed to reset password.' });
          break;
        default:
          break;
      }
    }
  };

  const toggleNewPasswordVisibility = () => {
    setShowNewPassword(prevState => !prevState);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(prevState => !prevState);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
      <div className="bg-white p-6 rounded-md shadow-md w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-center">{step === 1 ? 'Forgot Password' : step === 2 ? 'Verify Code' : 'Reset Password'}</h2>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            {step === 1 && (
              <div className="flex flex-col">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email address</label>
                <input
                  id="email"
                  {...register('email', { required: 'Email is required.' })}
                  type="email"
                  className={`mt-1 block w-full px-3 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                />
                {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>}
                {emailSent && !errors.email && <p className="mt-2 text-sm text-green-600">Email sent successfully. Please check your inbox.</p>} {/* Success message */}
              </div>
            )}
            {step === 2 && (
              <div className="flex flex-col">
                <p className="text-sm text-gray-600 mb-2">A verification code has been sent to your email address.</p> {/* Informational message */}
                <label htmlFor="code" className="block text-sm font-medium text-gray-700">Verification Code</label>
                <input
                  id="code"
                  {...register('code', { required: 'Verification code is required.' })}
                  type="text"
                  className={`mt-1 block w-full px-3 py-2 border ${errors.code ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                />
                {errors.code && <p className="mt-2 text-sm text-red-600">{errors.code.message}</p>}
              </div>
            )}
            {step === 3 && (
              <div className="flex flex-col">
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">New Password</label>
                <div className="relative">
                  <input
                    id="newPassword"
                    {...register('newPassword', {
                      required: 'New password is required.',
                      minLength: {
                        value: 8,
                        message: 'Password must be at least 8 characters long.'
                      }
                    })}
                    type={showNewPassword ? 'text' : 'password'}
                    className={`mt-1 block w-full px-3 py-2 border ${errors.newPassword ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer" onClick={toggleNewPasswordVisibility}>
                    <img src={showNewPassword ? "/public/hide.png" : "/public/show.png"} alt="toggle visibility" className="h-5 w-5" />
                  </span>
                </div>
                {errors.newPassword && <p className="mt-2 text-sm text-red-600">{errors.newPassword.message}</p>}
                
                <label htmlFor="confirmPassword" className="block mt-4 text-sm font-medium text-gray-700">Confirm Password</label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    {...register('confirmPassword', {
                      required: 'Confirm password is required.',
                      validate: value => value === newPassword || 'Passwords do not match.'
                    })}
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={`mt-1 block w-full px-3 py-2 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer" onClick={toggleConfirmPasswordVisibility}>
                    <img src={showConfirmPassword ? "/public/hide.png" : "/public/show.png"} alt="toggle visibility" className="h-5 w-5" />
                  </span>
                </div>
                {errors.confirmPassword && <p className="mt-2 text-sm text-red-600">{errors.confirmPassword.message}</p>}
              </div>
            )}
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
              {step === 1 ? 'Send Reset Code' : step === 2 ? 'Verify Code' : 'Reset Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PasswordForgetForm;

