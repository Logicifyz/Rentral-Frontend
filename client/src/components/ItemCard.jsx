import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import useOtherUserStore from './otheruserStore';
import useLikeStore from '../components/likeStore';
import { Carousel } from 'react-responsive-carousel';
import defaultProfilePicture from "../defaultprofilepic.jpeg";
import 'react-responsive-carousel/lib/styles/carousel.min.css';

const ItemCard = ({ item, onEdit, onDelete, showActions, onReport, isLoggedIn, userId, onLike, isLiked }) => {
    const [ownerDetails, setOwnerDetails] = useState(null);
    const navigate = useNavigate();
    const setOtherUser = useOtherUserStore((state) => state.setOtherUser);
    const { removeDeletedItem } = useLikeStore();

    useEffect(() => {
        const fetchOwnerDetails = async () => {
            if (item && item.userID) {
                try {
                    const response = await axios.post(`http://localhost:3001/items/itemOwner`, { userID: item.userID });
                    setOwnerDetails(response.data);
                } catch (error) {
                    console.error('Error fetching item owner details:', error);
                }
            }
        };

        fetchOwnerDetails();
    }, [item]);

    if (!item || !item.userID) {
        return <div className="text-center text-red-500">Item data is not available.</div>;
    }

    const renderCarousel = (images) => {
        console.log('Images passed to carousel:', images); // Log the images received by the carousel
        if (images && images.length > 0) {
            return (
                <Carousel
                    showThumbs={false}
                    infiniteLoop={true}
                    autoPlay={true}
                    interval={3000}
                    showStatus={false}
                    swipeable={false}
                    emulateTouch={false}
                    showArrows={false}
                >
                    {images.map((image, index) => (
                        <div key={index} className="relative w-full h-48 overflow-hidden rounded-t-lg">
                            <div
                                className="absolute inset-0 bg-cover bg-center filter blur-sm"
                                style={{ backgroundImage: `url(${image})` }}
                            ></div>
                            <img
                                src={image}
                                alt={`Image ${index}`}
                                className="relative z-10 max-h-full object-contain"
                            />
                        </div>
                    ))}
                </Carousel>
            );
        }
        return <div>No image available</div>;
    };

    const handleReportClick = (listingId) => {
        if (isLoggedIn && item.userID !== userId) {
            onReport(listingId);
        } else if (!isLoggedIn) {
            navigate('/login');
        }
    };

    const handleDelete = async () => {
        try {
            await onDelete(item.listing_id);
            removeDeletedItem(item.listing_id);
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    };

    const handleProfileClick = () => {
        if (ownerDetails) {
            setOtherUser(ownerDetails);
            navigate(`/profile/${ownerDetails.userID}`);
        }
    };

    return (
        <div className="border rounded-lg shadow-lg flex flex-col transform transition-transform duration-200 hover:shadow-2xl hover:scale-105 relative" style={{ width: '285px', height: '360px' }}>
            <Link to={`/items/${item.listing_id}`} className="w-full h-2/3 overflow-hidden rounded-t-lg">
                {renderCarousel(item.images)}
            </Link>
            <div className="p-4 bg-white flex-grow flex flex-col justify-between">
                {ownerDetails && (
                    <div className="flex items-center mb-2">
                        <button onClick={handleProfileClick} className="flex items-center">
                            <img
                                src={ownerDetails.profilePic || defaultProfilePicture}
                                alt={ownerDetails.username}
                                className="w-8 h-8 rounded-full mr-2"
                            />
                            <span>{ownerDetails.username}</span>
                        </button>
                    </div>
                )}
                <div>
                    <h2 className="text-lg font-semibold">{item.name || 'No Name Available'}</h2>
                    <p className="font-bold">${item.price || 'N/A'}/Hr</p>
                    <div className="flex justify-between items-center">
                        {onLike && (
                            <button
                                onClick={() => onLike(item)}
                                className={`text-3xl ${isLiked ? 'text-red-500' : 'text-gray-500'}`}
                            >
                                {isLiked ? '♥' : '♡'}
                            </button>
                        )}
                        {isLoggedIn && item.userID !== userId && (
                            <button
                                onClick={() => handleReportClick(item.listing_id)}
                                className="text-red-500 text-2xl"
                            >
                                !!
                            </button>
                        )}
                    </div>
                </div>
                {showActions && (
                    <div className="mt-2 flex justify-between">
                        <button
                            onClick={() => onEdit(item)}
                            className="bg-green-900 text-white px-4 py-2 rounded"
                        >
                            Edit
                        </button>
                        <button
                            onClick={handleDelete}
                            className="bg-red-500 text-white px-4 py-2 rounded"
                        >
                            Delete
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ItemCard;
