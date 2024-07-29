// VerificationPanel.jsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const VerificationPanel = ({ userId }) => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const onSubmit = async (data) => {
        try {
            const response = await axios.post('http://localhost:3001/api/verification', data ,{
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 200) {
                setMessage(response.data.message);
                navigate('/dashboard'); // Redirect to dashboard after successful verification
            } else {
                throw new Error(response.data.message);
            }
        } catch (error) {
            console.error('Error:', error.message);
            if (error.response && error.response.status === 400) {
                setMessage('Invalid verification code. Please check and try again.');
            } else if (error.response && error.response.status === 410) {
                setMessage('Expired verification code. Please request a new code.');
            } else {
                setMessage('Error: ' + error.message);
            }
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-75">
            <div className="max-w-md w-full p-6 bg-white rounded shadow-lg">
                <h2 className="text-2xl mb-4">User Verification</h2>
                <div className="mt-4 text-black">An email has been sent to your account.</div>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label htmlFor="verificationCode" className="block mb-1">Verification Code:</label>
                        <input
                            type="text"
                            id="verificationCode"
                            name="verificationCode"
                            {...register('verificationCode', { required: true })}
                            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:border-blue-500"
                        />
                        {errors.verificationCode && <p className="text-red-500">Verification code is required.</p>}
                    </div>
                    <div>
                        <button type="submit" className="w-full bg-[#275B3A] text-white py-2 px-4 rounded-md focus:outline-none">Submit Verification Code</button>
                    </div>
                </form>
                {message && <div className="mt-4 text-red-500">{message}</div>}
            </div>
        </div>
    );
};

export default VerificationPanel;
