import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const VerifyEmailPage = () => {
    const { token } = useParams();
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();

    const verifyUser = async () => {
        try {
            const response = await axios.post('http://localhost:3001/api/verify-email', { token }, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 200) {
                setSuccessMessage('Email verified successfully!');
                setErrorMessage(''); // Clear any existing error messages
                setTimeout(() => navigate('/login'), 2000); // Redirect after 2 seconds
            } else {
                throw new Error(response.data.message);
            }
        } catch (error) {
            console.error('Error:', error.message);
            setSuccessMessage(''); // Clear any existing success messages
            setErrorMessage('Failed to verify email. Invalid verification token.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-10 text-center">
                <h2 className="text-2xl mb-4">Verify Your Email</h2>
                <button
                    onClick={verifyUser}
                    className="w-full bg-[#275B3A] text-white py-2 px-4 rounded-md focus:outline-none"
                >
                    Verify Email
                </button>
                {successMessage && <div className="mt-4 text-green-500">{successMessage}</div>}
                {errorMessage && <div className="mt-4 text-red-500">{errorMessage}</div>}
            </div>
        </div>
    );
};

export default VerifyEmailPage;
