import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import useUserStore from './userStore';
import useSessionStore from './sessionStore';

function SessionExpired() {
    const [timeLeft, setTimeLeft] = useState(15);
    const navigate = useNavigate();
    const user = useUserStore((state) => state.user);
    const setUser = useUserStore((state) => state.setUser);
    const clearUser = useUserStore((state) => state.clearUser);
    const setSessionExpiring = useSessionStore((state) => state.setSessionExpiring);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    clearInterval(timer);
                    clearUser();
                    localStorage.removeItem("user");
                    navigate('/login'); // Redirect to login after time expires
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [navigate, clearUser]);

    const handleExtendSession = async () => {
        try {
            const token = user.token;
            const response = await axios.post(
                'http://localhost:3001/api/refreshToken',
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                // Reset session expiring state
                setSessionExpiring(false);

                const existingUser = JSON.parse(localStorage.getItem('user')) || {};
                const updatedUser = { ...existingUser, token: response.data.token };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
                navigate(-1); // Go back to the previous page
            } else {
                navigate('/login');
            }
        } catch (error) {
            console.error('Error extending session:', error);
            navigate('/login');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto text-center">
                <h2 className="text-2xl font-bold mb-4">Session Expiring</h2>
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
