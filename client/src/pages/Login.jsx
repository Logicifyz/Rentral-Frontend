import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Joi from 'joi';
import useUserStore from '../components/userStore'; // Adjust the path

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const setUser = useUserStore((state) => state.setUser);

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

      const response = await axios.post('http://localhost:3000/api/login', data, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const { token, user: user_info } = response.data;

      const loggedInUser = {
        token,
        id: user_info.id,
        email: user_info.email,
        name: user_info.username
      };


      setUser(loggedInUser); // Set logged-in user using Zustand
        
      // Optionally, you can store user in localStorage
      localStorage.setItem('user', JSON.stringify(loggedInUser));

      console.log('Login successful:', response.data);
      console.log('User:', loggedInUser);

      navigate('/dashboard');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Sign in to your account</h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">Email address</label>
              <input id="email" {...register('email', { required: 'Email is required.' })} type="email" required className="input-field" placeholder="Email address" />
              {errors.email && <p className="error-message">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input id="password" {...register('password', { required: 'Password is required.' })} type="password" required className="input-field" placeholder="Password" />
              {errors.password && <p className="error-message">{errors.password.message}</p>}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm">
              <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                Forgot your password?
              </a>
            </div>
          </div>

          <div>
            <button type="submit" className="button">Sign in</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;