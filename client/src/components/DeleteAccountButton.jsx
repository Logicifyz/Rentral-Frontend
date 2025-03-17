import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import useUserStore from './userStore';

const DeleteAccountButton = () => {
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState('');
    const setUser = useUserStore((state) => state.setUser); 
    const navigate = useNavigate(); 

    const handleDeleteAccount = async () => {
        setIsDeleting(true);
        try {
            const user = useUserStore.getState().user;
            const { userID, token } = user;
            
            const response = await axios.delete(`http://localhost:3001/api/users/${userID}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.status === 200) {
                setDeleteMessage('Account deleted successfully.');
                setUser(null); 
                navigate('/'); 
            } else {
                setDeleteMessage('Failed to delete account.');
            }
        } catch (error) {
            console.error('Error deleting account:', error);
            setDeleteMessage('Error deleting account.');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div>
            <button
                onClick={handleDeleteAccount}
                className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-md focus:outline-none"
                disabled={isDeleting}
            >
                {isDeleting ? 'Deleting...' : 'Delete Account'}
            </button>
            {deleteMessage && <p className="text-red-500 mt-2">{deleteMessage}</p>}
        </div>
    );
};

export default DeleteAccountButton;
