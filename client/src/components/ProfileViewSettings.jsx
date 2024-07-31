import React, { useState } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import Joi from 'joi';
import useUserStore from './userStore';
import DeleteAccountButton from './DeleteAccountButton';

const ChangePasswordPanel = () => {
    const { register, handleSubmit, formState: { errors }, setError: setFormError } = useForm();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const user = useUserStore((state) => state.user);

    const changePasswordSchema = Joi.object({
        oldPassword: Joi.string().min(8).required().messages({
            'string.empty': 'Old password is required.',
            'string.min': 'Old password must be at least 8 characters long.'
        }),
        newPassword: Joi.string().min(8).required().messages({
            'string.empty': 'New password is required.',
            'string.min': 'New password must be at least 8 characters long.'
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
            const token = user.token;
            const response = await axios.post('http://localhost:3001/api/changepassword', data, {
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

    return (
        <div className="w-full bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-3">Change Password</h2>
            <hr className="border-t border-gray-300 mb-4" />
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-4">
                    <label className="block text-gray-700">Old Password</label>
                    <input
                        {...register('oldPassword')}
                        type="password"
                        className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    {errors.oldPassword && (
                        <p className="text-red-500 text-sm mt-2">{errors.oldPassword.message}</p>
                    )}
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700">New Password</label>
                    <input
                        {...register('newPassword')}
                        type="password"
                        className="w-full px-4 py-2 mt-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    {errors.newPassword && (
                        <p className="text-red-500 text-sm mt-2">{errors.newPassword.message}</p>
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
            <DeleteAccountButton />
        </div>
    );
};

export default ChangePasswordPanel;
