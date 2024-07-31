import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import useUserStore from '../components/userStore'; // Adjust import based on actual file structure

const VerificationPanel = ({ userId }) => {
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const clearUser = useUserStore((state) => state.clearUser);
    const user = useUserStore((state) => state.user);

    // Check if the user object is defined and has a userID
    const userID = user && user.userID;

    const handleSendVerificationLink = async () => {
        if (!userID) {
            setMessage('User ID not found.');
            return;
        }

        try {
            const response = await axios.post('http://localhost:3001/api/send-verification-link', { userID }, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 200) {
                setMessage('A verification link has been sent to your email.');
            } else {
                throw new Error(response.data.message);
            }
        } catch (error) {
            console.error('Error:', error.message);
            setMessage('Failed to send verification link. Please try again.');
        }
    };

    const handleCancel = async () => {
        if (!userID) {
            setMessage('User ID not found.');
            return;
        }

        try {
            console.log('Canceling verification for user:', userID);
            await axios.post('http://localhost:3001/api/cancel-verification', { userID }, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            clearUser(); // Clear user state
            navigate('/home'); // Redirect to home or any other page after canceling
        } catch (error) {
            console.error('Error:', error.message);
            setMessage('Failed to cancel verification. Please try again.');
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-75">
            <div className="relative max-w-md w-full p-6 bg-white rounded shadow-lg">
                <button onClick={handleCancel} className="absolute top-2 right-2">
                    <img src="/public/x.png" alt="Cancel" className="h-6 w-6" />
                </button>
                <h2 className="text-2xl mb-4">User Verification</h2>
                <div className="mt-4 text-black">Send verification email to your email?</div>
                <div className="mt-4">
                    <button onClick={handleSendVerificationLink} className="w-full bg-[#275B3A] text-white py-2 px-4 rounded-md focus:outline-none">
                        Send Verification Link
                    </button>
                </div>
                {message && <div className="mt-4 text-red-500">{message}</div>}
            </div>
        </div>
    );
};

export default VerificationPanel;

