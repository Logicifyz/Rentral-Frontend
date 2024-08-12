import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; // Import axios
import useUserStore from './userStore';
import { set } from 'date-fns';

function SessionExpired() {
    const [timeLeft, setTimeLeft] = useState(15);
    const [sessionExtended, setSessionExtended] = useState(false);
    const navigate = useNavigate();
    const user = useUserStore((state) => state.user);
    const setUser = useUserStore((state) => state.setUser);
    const clearUser = useUserStore((state) => state.clearUser);

    useEffect(() => {
        console.log(user);

        // Countdown for 15 seconds
        const timer = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    clearInterval(timer);
                    if (!sessionExtended) {
                        clearUser();
                        localStorage.removeItem("user");
                        navigate('/login'); // Redirect to login after time expires
                    }
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [navigate, sessionExtended]);

    const handleExtendSession = async () => {
        try {
            const token = user.token;
            console.log(user);
    
            const response = await axios.post(
                'http://localhost:3001/api/refreshToken', // URL to your refresh token endpoint
                {}, // No additional data needed for refreshing token
                {
                    headers: {
                        Authorization: `Bearer ${token}`, // Set the Authorization header with the token
                    },
                }
            );
            console.log('Refresh token response:', response.data);
            if (response.data.success) {
                setSessionExtended(true); // Indicate that the session has been extended
    
                // Get the existing user from local storage
                const existingUser = JSON.parse(localStorage.getItem('user')) || {};
    
                // Update the token in the existing user object
                const updatedUser = { ...existingUser, token: response.data.token };
    
                // Save the updated user object back to local storage
                localStorage.setItem('user', JSON.stringify(updatedUser));
    
                // Update the user state in the store
                setUser(updatedUser);
    
                console.log("after refresh", updatedUser);
                console.log(localStorage.getItem('user'));
    
                navigate(-1); // Go back to the previous page
            } else {
                navigate('/login');
            }
        } catch (error) {
            console.error('Error extending session:', error);
            navigate('/login'); // Redirect to login on fetch error
        }
    };
    

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto text-center">
                <h2 className="text-2xl font-bold mb-4">Session Expired</h2>
                <p className="text-lg mb-4">Your session is about to expire in {timeLeft} seconds.</p>
                <button
                    onClick={handleExtendSession}
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors duration-300"
                >
                    Extend Session
                </button>
            </div>
        </div>
    );
}

export default SessionExpired;
