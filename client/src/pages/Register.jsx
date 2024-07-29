import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import Joi from 'joi';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    mode: 'onBlur',
    reValidateMode: 'onChange'
  });
  const [formErrors, setFormErrors] = useState({}); // State to hold form errors
  const [serverError, setServerError] = useState(null); // State to hold server error

  const password = React.useRef({});
  password.current = watch('password', '');

  const registrationSchema = Joi.object({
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
    birthdate: Joi.date().iso().required().messages({
      'date.base': 'Birthdate must be a valid date.',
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

      const response = await axios.post('http://localhost:3000/api/users/register', gooddata, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('Registration successful:', response.data);
      navigate('/login');
    } catch (error) {
      let errorList = {};

      if (error.isJoi) {
        errorList = error.details.reduce((acc, curr) => {
          acc[curr.context.key] = curr.message;
          return acc;
        }, {});
        console.error('Validation error:', errorList);
        setFormErrors(errorList); // Update state with validation errors
      } else if (error.response && error.response.status === 409) {
        setServerError('Email already exists. Please use a different email.'); // Handle specific server error (email already exists)
      } else if (error.response) {
        console.error('Server responded with error:', error.response.data);
        setServerError('Email already exists'); // Handle generic server error
      } else if (error.request) {
        console.error('No response received from server:', error.request);
        setServerError('No response received from server. Please try again later.'); // Handle no response error
      } else {
        console.error('Error setting up request:', error.message);
        setServerError('An unexpected error occurred. Please try again later.'); // Handle unexpected errors
      }

      console.error('Full error object:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg overflow-hidden space-y-8 p-10">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">Register</h2>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-gray-700">Email address</label>
              <input id="email-address" {...register('email')} type="email" required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Enter your email address" />
              {formErrors.email && <p className="text-sm text-red-600 mt-1">{formErrors.email}</p>}
              {serverError && <p className="text-sm text-red-600 mt-1">{serverError}</p>}
            </div>
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username</label>
              <input id="username" {...register('username')} type="text" required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Enter your username" />
              {formErrors.username && <p className="text-sm text-red-600 mt-1">{formErrors.username}</p>}
            </div>
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">First name</label>
              <input id="firstName" {...register('firstName')} type="text" required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Enter your first name" />
              {formErrors.firstName && <p className="text-sm text-red-600 mt-1">{formErrors.firstName}</p>}
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Last name</label>
              <input id="lastName" {...register('lastName')} type="text" required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Enter your last name" />
              {formErrors.lastName && <p className="text-sm text-red-600 mt-1">{formErrors.lastName}</p>}
            </div>
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700">Gender</label>
              <select id="gender" {...register('gender')} required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm">
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {formErrors.gender && <p className="text-sm text-red-600 mt-1">{formErrors.gender}</p>}
            </div>
            <div>
              <label htmlFor="birthdate" className="block text-sm font-medium text-gray-700">Birthdate</label>
              <input id="birthdate" {...register('birthdate')} type="date" required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm" />
              {formErrors.birthdate && <p className="text-sm text-red-600 mt-1">{formErrors.birthdate}</p>}
            </div>
            <div>
              <label htmlFor="community" className="block text-sm font-medium text-gray-700">Community</label>
              <input id="community" {...register('community')} type="text" required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Enter your community" />
              {formErrors.community && <p className="text-sm text-red-600 mt-1">{formErrors.community}</p>}
            </div>
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">Phone number</label>
              <input id="phoneNumber" {...register('phoneNumber')} type="text" required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Enter your phone number" />
              {formErrors.phoneNumber && <p className="text-sm text-red-600 mt-1">{formErrors.phoneNumber}</p>}
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
              <input id="password" {...register('password')} type="password" required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Enter your password" />
              {formErrors.password && <p className="text-sm text-red-600 mt-1">{formErrors.password}</p>}
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirm password</label>
              <input id="confirmPassword" {...register('confirmPassword', {
                validate: value => value === password.current || 'Passwords do not match.'
              })} type="password" required className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Confirm your password" />
              {errors.confirmPassword && <p className="text-sm text-red-600 mt-1">{errors.confirmPassword.message}</p>}
            </div>
          </div>
          <div>
            <button type="submit" className="w-full bg-275B3A text-white font-bold py-3 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500" style={{ backgroundColor: '#275B3A' }}>Register</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
