import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import useUserStore from '../components/userStore';

const ItemDetails = () => {
    const { listing_id } = useParams();
    const [item, setItem] = useState(null);
    const user = useUserStore((state) => state.user);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchItem = async () => {
            try {
                const response = await axios.get(`http://localhost:3001/items/${listing_id}`);
                const itemData = response.data;

                if (itemData.image) {
                    const base64String = btoa(
                        new Uint8Array(itemData.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
                    );
                    itemData.image = base64String;
                }

                setItem(itemData);
                console.log(itemData)
                console.log(item)
            } catch (error) {
                console.error('Error fetching item:', error);
            }
        };

        fetchItem();
    }, [listing_id]);

    if (!item) {
        return <div>Loading...</div>;
    }

    const startChatWithListing = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        try {
            await axios.post(
                'http://localhost:3001/api/messages/create-chat',
                {
                    receiver_id: item.userID,
                    listing_id: item.listing_id,
                },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );
            navigate('/chat');
        } catch (error) {
            console.error('Error starting chat:', error);
        }
    };

    const renderImage = (image) => (
        <div className="relative w-full h-64 md:h-80 lg:h-96 flex justify-center items-center mb-4">
            <div
                className="absolute inset-0 bg-cover bg-center filter blur-sm"
                style={{ backgroundImage: `url(data:image/jpeg;base64,${image})` }}
            ></div>
            <img
                src={`data:image/jpeg;base64,${image}`}
                alt={item.name}
                className="relative z-10 max-h-full object-contain"
            />
            <button
                className="absolute bottom-4 right-4 bg-green-900 text-white px-8 py-2 rounded"
                onClick={startChatWithListing}
            >
                Chat
            </button>
        </div>
    );

    return (
        <div className="container mx-auto p-4">
            <div className="bg-white shadow-md rounded-lg p-6">
                <div className="mb-4">
                    {item.image ? renderImage(item.image) : <div>No image available</div>}
                </div>
                <div className="mb-4">
                    <h1 className="text-2xl font-bold mb-2">{item.name}</h1>
                    <p className="text-xl font-semibold text-gray-700 mb-4">${item.price}</p>
                </div>
                <div className="mb-4">
                    <h2 className="text-xl font-bold mb-2">Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <p className="text-md text-gray-700"><strong>Condition:</strong> {item.condition}</p>
                        <p className="text-md text-gray-700"><strong>Category:</strong> {item.category}</p>
                        <p className="text-md text-gray-700"><strong>Listed:</strong> {new Date(item.listed_date).toLocaleDateString()}</p>
                    </div>
                </div>
                <div>
                    <h2 className="text-xl font-bold mb-2">Description</h2>
                    <p className="text-md text-gray-700">{item.description}</p>
                </div>
            </div>
        </div>
    );
};

export default ItemDetails;
