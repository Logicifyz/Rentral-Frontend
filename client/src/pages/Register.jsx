import React from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import Joi from 'joi';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    mode: 'onBlur', // Validate on blur
    reValidateMode: 'onChange' // Re-validate on change
  });

  // Password and confirmPassword validation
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
    confirmPassword: Joi.any().equal(Joi.ref('password')).required().label('Confirm password')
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
      // Remove confirmPassword field from data
      const formData = { ...data };
      await registrationSchema.validateAsync(formData, { abortEarly: false });

      // If validation successful, continue with form submission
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
      }
      const response = await axios.post('http://localhost:3000/api/register', gooddata, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log(gooddata)
      console.log('Registration successful:', response.data);
      navigate('/login');
    } catch (error) {
      if (error.isJoi) {
        const errorMessages = error.details.reduce((acc, curr) => {
          acc[curr.context.key] = curr.message;
          return acc;
        }, {});
        console.error('Validation error:', errorMessages);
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg overflow-hidden space-y-8 p-6">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">Register</h2>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-6">
            <div>
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <input id="email-address" {...register('email')} type="email" required className="input-field" placeholder="Email address" />
              {errors.email && <p className="error-message">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="username" className="sr-only">Username</label>
              <input id="username" {...register('username')} type="text" required className="input-field" placeholder="Username" />
              {errors.username && <p className="error-message">{errors.username.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="sr-only">First name</label>
                <input id="firstName" {...register('firstName')} type="text" required className="input-field" placeholder="First name" />
                {errors.firstName && <p className="error-message">{errors.firstName.message}</p>}
              </div>
              <div>
                <label htmlFor="lastName" className="sr-only">Last name</label>
                <input id="lastName" {...register('lastName')} type="text" required className="input-field" placeholder="Last name" />
                {errors.lastName && <p className="error-message">{errors.lastName.message}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="gender" className="sr-only">Gender</label>
              <select id="gender" {...register('gender')} required className="input-field">
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.gender && <p className="error-message">{errors.gender.message}</p>}
            </div>
            <div>
              <label htmlFor="birthdate" className="sr-only">Birthdate</label>
              <input id="birthdate" {...register('birthdate')} type="date" required className="input-field" />
              {errors.birthdate && <p className="error-message">{errors.birthdate.message}</p>}
            </div>
            <div>
              <label htmlFor="community" className="sr-only">Community</label>
              <input id="community" {...register('community')} type="text" required className="input-field" placeholder="Community" />
              {errors.community && <p className="error-message">{errors.community.message}</p>}
            </div>
            <div>
              <label htmlFor="phoneNumber" className="sr-only">Phone number</label>
              <input id="phoneNumber" {...register('phoneNumber')} type="text" required className="input-field" placeholder="Phone number" />
              {errors.phoneNumber && <p className="error-message">{errors.phoneNumber.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input id="password" {...register('password')} type="password" required className="input-field" placeholder="Password" />
              {errors.password && <p className="error-message">{errors.password.message}</p>}
            </div>
            <div>
              <label htmlFor="confirmPassword" className="sr-only">Confirm password</label>
              <input id="confirmPassword" {...register('confirmPassword', {
                validate: value => value === password.current || 'Passwords do not match.'
              })} type="password" required className="input-field" placeholder="Confirm password" />
              {errors.confirmPassword && <p className="error-message">{errors.confirmPassword.message}</p>}
            </div>
          </div>

          <div>
            <button type="submit" className="w-full bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">Register</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;