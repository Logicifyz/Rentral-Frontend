import React, { useState } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import Joi from 'joi';
import useUserStore from './userStore';

const ChangePasswordPanel = () => {
    const { register, handleSubmit, formState: { errors }, setError: setFormError } = useForm();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [deleteError, setDeleteError] = useState(''); // State for deletion errors
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false); // State to show/hide the confirm delete panel
    const user = useUserStore((state) => state.user);

    const changePasswordSchema = Joi.object({
        oldPassword: Joi.string().min(8).required().messages({
            'string.empty': 'Old password is required.',
            'string.min': 'Old password must be at least 8 characters long.'
        }),
        newPassword: Joi.string().min(8).required().messages({
            'string.empty': 'New password is required.',
            'string.min': 'New password must be at least 8 characters long.'
        }),
        confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
            'any.only': 'Confirm password does not match new password.',
            'string.empty': 'Confirm password is required.'
        })
    });

    const onSubmit = async (data) => {
        setLoading(true);
        setMessage('');
        setError('');
        try {
            // Validate the form data
            await changePasswordSchema.validateAsync(data, { abortEarly: false });

            // Make API request to change password
            const { oldPassword, newPassword } = data;
            const token = user.token;
            const response = await axios.post('http://localhost:3001/api/changepassword', { oldPassword, newPassword }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.status === 200) {
                setMessage('Password changed successfully.');
            } else {
                setError('Failed to change password.');
            }
        } catch (error) {
            if (error.isJoi) {
                // Handle Joi validation errors
                const errorMessages = error.details.reduce((acc, curr) => {
                    acc[curr.context.key] = curr.message;
                    return acc;
                }, {});
                Object.keys(errorMessages).forEach(field => {
                    setFormError(field, { type: 'manual', message: errorMessages[field] });
                });
            } else if (error.response && error.response.data) {
                // Handle API errors
                setError(error.response.data.message || 'Error changing password.');
            } else {
                // Handle unexpected errors
                console.error('Error:', error);
                setError('Error changing password.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        try {
            const token = user.token;
            await axios.delete('http://localhost:3001/api/deleteaccount', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            // Log out the user or redirect as needed
        } catch (error) {
            setDeleteError('Failed to delete account. Please try again.');
        }
    };

    return (
        <div className="w-full bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-3">Change Password</h2>
            <hr className="border-t border-gray-300 mb-4" />
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-4">
                    <label className="block text-gray-700">Old Password</label>
                    <div className="relative">
                        <input
                            {...register('oldPassword')}
                            type={showOldPassword ? 'text' : 'password'}
                            className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                        <div
                            className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                            onClick={() => setShowOldPassword(!showOldPassword)}
                        >
                            <img
                                src={showOldPassword ? '/hide.png' : '/show.png'}
                                alt="Toggle visibility"
                                className="h-6 w-6"
                            />
                        </div>
                    </div>
                    {errors.oldPassword && (
                        <p className="text-red-500 text-sm mt-2">{errors.oldPassword.message}</p>
                    )}
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700">New Password</label>
                    <div className="relative">
                        <input
                            {...register('newPassword')}
                            type={showNewPassword ? 'text' : 'password'}
                            className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                        <div
                            className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                        >
                            <img
                                src={showNewPassword ? '/hide.png' : '/show.png'}
                                alt="Toggle visibility"
                                className="h-6 w-6"
                            />
                        </div>
                    </div>
                    {errors.newPassword && (
                        <p className="text-red-500 text-sm mt-2">{errors.newPassword.message}</p>
                    )}
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700">Confirm New Password</label>
                    <div className="relative">
                        <input
                            {...register('confirmPassword')}
                            type={showConfirmPassword ? 'text' : 'password'}
                            className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                        <div
                            className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                            <img
                                src={showConfirmPassword ? '/hide.png' : '/show.png'}
                                alt="Toggle visibility"
                                className="h-6 w-6"
                            />
                        </div>
                    </div>
                    {errors.confirmPassword && (
                        <p className="text-red-500 text-sm mt-2">{errors.confirmPassword.message}</p>
                    )}
                </div>
                <button
                    type="submit"
                    className="mt-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-700"
                    disabled={loading}
                >
                    {loading ? 'Changing...' : 'Change Password'}
                </button>
                {message && <p className="mt-2 text-green-500">{message}</p>}
                {error && <p className="mt-2 text-red-500">{error}</p>}
            </form>

            <hr className="border-t border-gray-300 my-4" />

            <button
                className="mt-4 bg-red-500 text-white py-2 px-4 rounded hover:bg-red-700"
                onClick={() => setShowConfirmDelete(true)}
            >
                Delete Account
            </button>

            {showConfirmDelete && (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-1/3">
                        <h3 className="text-xl font-semibold mb-4">Confirm Delete Account</h3>
                        <p className="mb-4">Are you sure you want to delete your account? This action cannot be undone.</p>
                        {deleteError && <p className="text-red-500 text-sm mb-4">{deleteError}</p>} {/* Display deletion error */}
                        <div className="flex justify-end">
                            <button
                                className="mr-2 bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-700"
                                onClick={() => setShowConfirmDelete(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-700"
                                onClick={handleDeleteAccount}
                            >
                                Confirm Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChangePasswordPanel;
