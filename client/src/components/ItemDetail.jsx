import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import useUserStore from '../components/userStore';
import useOtherUserStore from '../components/otheruserStore';
import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css'; // Import carousel styles
import defaultProfilePicture from "../defaultprofilepic.jpeg"; // Replace with the actual path to the default profile picture

import ItemCard from './ItemCard'; // Import ItemCard for rendering similar items


const ItemDetails = () => {
    const { listing_id } = useParams();
    const [item, setItem] = useState(null);
    const [user, setUser] = useState(null);
    const [similarItems, setSimilarItems] = useState([]); // State for similar items
    const navigate = useNavigate();
    const setOtherUser = useOtherUserStore((state) => state.setOtherUser);
    const currentUser = useUserStore((state) => state.user);

    useEffect(() => {
        const fetchItem = async () => {
            try {
                const response = await axios.get(`http://localhost:3001/items/${listing_id}`);
                const itemData = response.data;

                if (itemData.images && itemData.images.length > 0) {
                    itemData.images = itemData.images.map(image =>
                        `data:image/jpeg;base64,${btoa(
                            new Uint8Array(image.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
                        )}`
                    );
                }
                setItem(itemData);
                fetchUser(itemData.userID);

                // Fetch similar items based on community and name
                if (itemData.community) {
                    fetchSimilarItems(itemData.community, itemData.name);
                }
            } catch (error) {
                console.error('Error fetching item:', error);
            }
        };

        const fetchUser = async (userID) => {
            try {
                const response = await axios.post('http://localhost:3001/api/otherprofile', { userID });
                const userData = response.data;
                setUser(userData);
            } catch (error) {
                console.error('Error fetching user:', error);
            }
        };

        fetchItem();
    }, [listing_id]);

    const fetchSimilarItems = async (community, itemName) => {
        try {
            const response = await axios.get('http://localhost:3001/items/all');
            if (response.data && Array.isArray(response.data)) {
                const similarItems = response.data.filter(
                    i => i.community === community && i.name.toLowerCase().includes(itemName.toLowerCase()) && i.listing_id !== listing_id
                );

                const itemsWithBase64Images = similarItems.map(item => {
                    if (item.images && item.images.length > 0) {
                        const base64Images = item.images.map(image =>
                            `data:image/jpeg;base64,${btoa(
                                new Uint8Array(image.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
                            )}`
                        );
                        return { ...item, images: base64Images };
                    }
                    return item;
                });
                setSimilarItems(itemsWithBase64Images);
            }
        } catch (error) {
            console.error('Error fetching similar items:', error);
        }
    };

    if (!item || !user) {
        return <div>Loading...</div>;
    }

    const handleProfileClick = () => {
        setOtherUser(user);
        navigate(`/profile/${user.userID}`);
    };

    const startChatWithListing = async () => {
        if (!currentUser) {
            navigate('/login');
            return;
        }

        try {
            const response = await axios.post(
                'http://localhost:3001/api/messages/create-chat',
                {
                    receiver_id: item.userID,
                    listing_id: item.listing_id,
                },
                {
                    headers: { Authorization: `Bearer ${currentUser.token}` },
                }
            );
            const createdChatRoom = response.data.chatRoom;
            navigate(`/chat?room_id=${createdChatRoom.room_id}`); // Adjust to navigate with room_id
        } catch (error) {
            console.error('Error creating chat room:', error);
        }
    };

    const handleExploreClick = () => {
        navigate('/gallery', {
            state: { searchTerm: item.name }
        });
    };

    const renderCarousel = () => (
        <Carousel
            showThumbs={false}
            infiniteLoop={true}
            autoPlay={false}
            showStatus={false}
            swipeable={true}
            emulateTouch={true}
            renderArrowPrev={(onClickHandler, hasPrev, label) =>
                hasPrev && (
                    <button
                        type="button"
                        onClick={onClickHandler}
                        title={label}
                        style={{
                            position: 'absolute',
                            zIndex: 2,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            left: 15,
                            backgroundColor: 'rgba(0, 0, 0, 0.5)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px',
                            cursor: 'pointer',
                        }}
                    >
                        &lt;
                    </button>
                )
            }
            renderArrowNext={(onClickHandler, hasNext, label) =>
                hasNext && (
                    <button
                        type="button"
                        onClick={onClickHandler}
                        title={label}
                        style={{
                            position: 'absolute',
                            zIndex: 2,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            right: 15,
                            backgroundColor: 'rgba(0, 0, 0, 0.5)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px',
                            cursor: 'pointer',
                        }}
                    >
                        &gt;
                    </button>
                )
            }
        >
            {item.images.map((image, index) => (
                <div key={index} className="relative w-full h-64 md:h-80 lg:h-96 flex justify-center items-center mb-4">
                    <div
                        className="absolute inset-0 bg-cover bg-center filter blur-sm"
                        style={{ backgroundImage: `url(${image})` }}
                    ></div>
                    <img
                        src={image}
                        alt={`${item.name} - ${index}`}
                        className="relative z-10 max-h-full object-contain"
                    />
                </div>
            ))}
        </Carousel>
    );

    return (
        <div className="container mx-auto p-4">
            <div className="bg-white shadow-md rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center cursor-pointer" onClick={handleProfileClick}>
                        <img
                            src={user.profilePic ? `data:image/jpeg;base64,${user.profilePic}` : defaultProfilePicture}
                            alt={user.username}
                            className="w-10 h-10 rounded-full mr-4"
                        />
                        <span className="font-medium text-gray-700">{user.username}</span>
                    </div>
                </div>
                <div className="mb-4">
                    {item.images && item.images.length > 0 ? renderCarousel() : <div>No image available</div>}
                </div>
                <div className="mb-4 relative">
                    <h1 className="text-2xl font-bold mb-2">{item.name}</h1>
                    <p className="text-xl font-semibold text-gray-700 mb-4">${item.price}</p>
                    {currentUser && currentUser.userID !== item.userID && (
                        <button
                            className="absolute bottom-4 right-4 bg-green-900 text-white px-8 py-2 rounded"
                            onClick={startChatWithListing}
                        >
                            Chat
                        </button>
                    )}
                </div>
                <div className="mb-4">
                    <h2 className="text-xl font-bold mb-2">Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <p className="text-md text-gray-700"><strong>Condition:</strong> {item.condition}</p>
                        <p className="text-md text-gray-700"><strong>Community:</strong> {item.community || "Not specified"}</p>
                        <p className="text-md text-gray-700"><strong>Category:</strong> {item.category}</p>
                        <p className="text-md text-gray-700"><strong>Listed:</strong> {new Date(item.listed_date).toLocaleDateString()}</p>
                    </div>
                </div>
                <div>
                    <h2 className="text-xl font-bold mb-2">Description</h2>
                    <p className="text-md text-gray-700">{item.description}</p>
                </div>
            </div>

            {/* More Like This In Your Community Section */}
            {currentUser && (
                <div className="mt-8">
                    <h2 className="text-4xl font-bold text-center mb-4">More Like This In Your Community</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {similarItems.length > 0 ? (
                            similarItems.map(similarItem => (
                                <div key={similarItem.listing_id} className="col-span-1">
                                    <ItemCard
                                        item={similarItem}
                                        showActions={false}
                                        userId={currentUser ? currentUser.userID : null}
                                    />
                                </div>
                            ))
                        ) : (
                            <div className="flex justify-center items-center w-full col-span-full">
                                <p className="text-l font-bold text-gray-500">No Items Like This In Your Community</p>
                            </div>
                        )}
                    </div>
                    <div className="mt-4 text-center">
                        <p className="text-sm text-gray-500 mb-2">Explore Outside Of Your Community?</p>
                        <button
                            className="bg-blue-500 text-white px-4 py-2 rounded"
                            onClick={handleExploreClick}
                        >
                            Go
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ItemDetails;
