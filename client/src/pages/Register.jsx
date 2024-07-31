import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import Joi from 'joi';
import { useNavigate } from 'react-router-dom';
import tlds from '../components/tlds.json';

const Register = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    mode: 'onBlur',
    reValidateMode: 'onChange'
  });

  const [formErrors, setFormErrors] = useState({}); // State to hold form errors
  const [serverError, setServerError] = useState(''); // State to hold server error
  const [passwordVisible, setPasswordVisible] = useState(false); // State to toggle password visibility
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false); // State to toggle confirm password visibility


  const password = useRef({});
  password.current = watch('password', '');

  const registrationSchema = Joi.object({
    email: Joi.string().email({ tlds: { allow: tlds } }).required().messages({
      'string.email': 'Email must be a valid email address.',
      'any.required': 'Email is required.'
    }),
    username: Joi.string().alphanum().min(3).max(30).required().messages({
      'string.empty': 'Username is required.',
      'string.alphanum': 'Username must only contain alpha-numeric characters.',
      'string.min': 'Username must be at least 3 characters long.',
      'string.max': 'Username must be at most 30 characters long.'
    }),
    password: Joi.string().min(8).required().messages({
      'string.empty': 'Password is required.',
      'string.min': 'Password must be at least 8 characters long.'
    }),
    confirmPassword: Joi.any().valid(Joi.ref('password')).required().label('Confirm password')
      .messages({
        'any.only': 'Passwords must match.',
        'any.required': 'Please confirm your password.'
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
    birthdate: Joi.date().max('now').iso().required().messages({
      'date.base': 'Birthdate must be a valid date.',
      'date.max': 'Birthdate cannot be a future date.',
      'any.required': 'Birthdate is required.'
    }),
    community: Joi.string().max(50).required().messages({
      'string.empty': 'Community is required.',
      'string.max': 'Community must be at most 50 characters long.'
    }),
    phoneNumber: Joi.string().max(15).required().messages({
      'string.empty': 'Phone number is required.',
      'string.max': 'Phone number must be at most 15 characters long.'
    })
  });
  const togglePasswordVisibility = () => {
    setShowNewPassword(prevState => !prevState);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(prevState => !prevState);
  };
  const onSubmit = async (data) => {
    try {
      const formData = { ...data };
      await registrationSchema.validateAsync(formData, { abortEarly: false });

      const gooddata = {
        email: formData.email,
        username: formData.username,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        gender: formData.gender,
        birthdate: formData.birthdate,
        community: formData.community,
        phoneNumber: formData.phoneNumber
      };

      const response = await axios.post('http://localhost:3001/api/users/register', gooddata, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('Registration successful:', response.data);
      navigate('/login');
    } catch (error) {
      let errorList = {};
      setServerError(''); // Reset server error on new submission

      if (error.isJoi) {
        // Handle Joi validation errors
        errorList = error.details.reduce((acc, curr) => {
          acc[curr.context.key] = curr.message;
          return acc;
        }, {});
        setFormErrors(errorList); // Update state with validation errors
      } else if (error.response) {
        // Handle server-side errors
        if (error.response.status === 409) {
          const errorMessages = error.response.data.message;
          if (errorMessages === 'Email already exists.') {
            errorList.email = 'Email already exists.';
          } else if (errorMessages === 'Username already exists.') {
            errorList.username = 'Username already exists.';
          }
        }
        setServerError('Server error: ' + (error.response.data.message || 'An unexpected error occurred.'));
      } else if (error.request) {
        setServerError('No response received from server. Please try again later.'); // Handle no response error
      } else {
        setServerError('An unexpected error occurred. Please try again later.'); // Handle unexpected errors
      }
      console.log("erorrlist:", errorList)
      console.error('Full error object:', error);
    }
  };
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg overflow-hidden space-y-8 p-10">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900">Register</h2>
          <p className="mt-2 text-sm text-gray-600">
            Already have an account?{' '}
            <a href="/login" className="text-green-600 hover:text-green-500">Log in</a>
          </p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-gray-700">Email address</label>
              <input id="email-address" {...register('email')} type="email" required className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.email ? 'border-red-500' : 'border-gray-300'}`} placeholder="Enter your email address" />
              {formErrors.email && <p className="text-sm text-red-600 mt-1">{formErrors.email}</p>}
            </div>
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username</label>
              <input id="username" {...register('username')} type="text" required className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.username ? 'border-red-500' : 'border-gray-300'}`} placeholder="Enter your username" />
              {formErrors.username && <p className="text-sm text-red-600 mt-1">{formErrors.username}</p>}
            </div>
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">First name</label>
              <input id="firstName" {...register('firstName')} type="text" required className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.firstName ? 'border-red-500' : 'border-gray-300'}`} placeholder="Enter your first name" />
              {formErrors.firstName && <p className="text-sm text-red-600 mt-1">{formErrors.firstName}</p>}
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Last name</label>
              <input id="lastName" {...register('lastName')} type="text" required className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.lastName ? 'border-red-500' : 'border-gray-300'}`} placeholder="Enter your last name" />
              {formErrors.lastName && <p className="text-sm text-red-600 mt-1">{formErrors.lastName}</p>}
            </div>
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700">Gender</label>
              <select id="gender" {...register('gender')} required className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.gender ? 'border-red-500' : 'border-gray-300'}`}>
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {formErrors.gender && <p className="text-sm text-red-600 mt-1">{formErrors.gender}</p>}
            </div>
            <div className="relative">
              <label htmlFor="birthdate" className="block text-sm font-medium text-gray-700">Birthdate</label>
              <input
                id="birthdate"
                {...register('birthdate')}
                type="date"
                max={today} // Set the maximum date to today
                required
                className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.birthdate ? 'border-red-500' : 'border-gray-300'}`}
              />
              {formErrors.birthdate && <p className="text-sm text-red-600 mt-1">{formErrors.birthdate}</p>}
            </div>

            <div>
              <label htmlFor="community" className="block text-sm font-medium text-gray-700">Community</label>
              <input id="community" {...register('community')} type="text" required className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.community ? 'border-red-500' : 'border-gray-300'}`} placeholder="Enter your community" />
              {formErrors.community && <p className="text-sm text-red-600 mt-1">{formErrors.community}</p>}
            </div>
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">Phone number</label>
              <input id="phoneNumber" {...register('phoneNumber')} type="text" required className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.phoneNumber ? 'border-red-500' : 'border-gray-300'}`} placeholder="Enter your phone number" />
              {formErrors.phoneNumber && <p className="text-sm text-red-600 mt-1">{formErrors.phoneNumber}</p>}
            </div>

            <div className="relative">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
              <input
                id="password"
                {...register('password', { required: 'Password is required' })}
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
              {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>}
            </div>

            <div className="relative">
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirm password</label>
              <input
                id="confirmPassword"
                {...register('confirmPassword', {
                  validate: value => value === password.current || 'Passwords do not match.'
                })}
                type={confirmPasswordVisible ? "text" : "password"}
                className={`appearance-none border-b-2 border-gray-300 bg-transparent w-full py-2 text-gray-900 placeholder-gray-500 focus:outline-none ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Confirm your password"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600"
                onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
              >
                <img
                  src={confirmPasswordVisible ? '/show.png' : '/hide.png'}
                  alt={confirmPasswordVisible ? 'Hide password' : 'Show password'}
                  className="h-5 w-5"
                />
              </button>
              {errors.confirmPassword && <p className="text-sm text-red-600 mt-1">{errors.confirmPassword.message}</p>}
            </div>
          </div>
          {serverError && <p className="text-sm text-red-600 mt-1">{serverError}</p>}
          <div className="flex space-x-4">
            <button type="submit" className="w-full bg-275B3A text-white font-bold py-3 px-4 rounded-md" style={{ backgroundColor: '#275B3A' }}>Register</button>
            <button type="button" onClick={() => navigate('/')} className="w-full bg-gray-400 text-white font-bold py-3 px-4 rounded-md">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
