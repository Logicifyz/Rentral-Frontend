import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import UserContext from '../contexts/UserContext';
import '../App.css';

const Login = () => {
    const navigate = useNavigate();
    const { setUser } = useContext(UserContext);
    const [message, setMessage] = useState('');

    const formik = useFormik({
        initialValues: {
            usernameOrEmail: '',
            password: ''
        },
        validationSchema: yup.object({
            usernameOrEmail: yup.string().trim()
                .min(3, 'Username or Email must be at least 3 characters')
                .max(50, 'Username or Email must be at most 50 characters')
                .required('Username or Email is required'),
            password: yup.string().trim()
                .min(8, 'Password must be at least 8 characters')
                .max(100, 'Password must be at most 100 characters')
                .required('Password is required')
        }),
        onSubmit: async (values) => {
            const usernameOrEmail = values.usernameOrEmail.trim();
            const isEmail = usernameOrEmail.includes('@');
            const payload = {
                password: values.password.trim(),
                [isEmail ? 'email' : 'username']: usernameOrEmail.toLowerCase()
            };
            try {
                const res = await axios.post('http://localhost:3000/login', payload);
                localStorage.setItem('accessToken', res.data.accessToken);
                setUser(res.data.user);
                navigate('/');
            } catch (err) {
                if (err.response && err.response.data) {
                    setMessage(err.response.data.message);
                } else {
                    setMessage('An error occurred. Please try again.');
                }
            }
        }
    });

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Sign in to your account</h2>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    <form className="space-y-6" onSubmit={formik.handleSubmit}>
                        <div>
                            <label htmlFor="usernameOrEmail" className="block text-sm font-medium text-gray-700">Username or Email</label>
                            <div className="mt-1">
                                <input
                                    id="usernameOrEmail"
                                    name="usernameOrEmail"
                                    type="text"
                                    autoComplete="username email"
                                    required
                                    className={`appearance-none block w-full px-3 py-2 border ${formik.touched.usernameOrEmail && formik.errors.usernameOrEmail ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                                    value={formik.values.usernameOrEmail}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    placeholder="Enter your username or email"
                                />
                                {formik.touched.usernameOrEmail && formik.errors.usernameOrEmail ? (
                                    <p className="text-red-500 text-xs mt-1">{formik.errors.usernameOrEmail}</p>
                                ) : null}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                            <div className="mt-1">
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    className={`appearance-none block w-full px-3 py-2 border ${formik.touched.password && formik.errors.password ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                                    value={formik.values.password}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                />
                                {formik.touched.password && formik.errors.password ? (
                                    <p className="text-red-500 text-xs mt-1">{formik.errors.password}</p>
                                ) : null}
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Sign in
                            </button>
                        </div>
                    </form>

                    {message && (
                        <div className="mt-4 flex items-center text-red-500 text-sm">
                            <AlertCircle className="h-4 w-4 mr-2" />
                            <span>{message}</span>
                        </div>
                    )}
                    <ToastContainer />
                </div>
            </div>
        </div>
    );
};

export default Login;