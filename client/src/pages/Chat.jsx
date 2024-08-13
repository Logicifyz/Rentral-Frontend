import React, { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import classNames from 'classnames';
import axios from 'axios';
import { io } from 'socket.io-client';
import useUserStore from '../components/userStore';
import { useNavigate, useLocation } from 'react-router-dom';
import Highlighter from 'react-highlight-words';
import defaultProfilePicture from "../defaultprofilepic.jpeg";
import CreateReviewPanel from '../components/CreateReviewPanel';
import Modal from 'react-modal';  
import { FaPaperPlane } from 'react-icons/fa';

const Chat = () => {
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [offerAmount, setOfferAmount] = useState('');
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearchActive, setIsSearchActive] = useState(false);
    const [profilePictures, setProfilePictures] = useState({});
    const [showReviewPanel, setShowReviewPanel] = useState(false);
    const [reviewOrderId, setReviewOrderId] = useState(null);
    const [itemImages, setItemImages] = useState({}); // Define state for item images
    const [showSuccessPopup, setShowSuccessPopup] = useState(false); // New state for success pop-up
    const user = useUserStore((state) => state.user);
    const navigate = useNavigate();
    const location = useLocation();
    const socketRef = useRef(null);

    // Updated getOrder function to return the most recent order
    const getOrder = () => {
        if (!selectedChat || !selectedChat.Orders || selectedChat.Orders.length === 0) return null;

        // Sort Orders by createdAt in descending order to get the latest order
        const sortedOrders = [...selectedChat.Orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        return sortedOrders[0];
    };

    const hasPendingOrAcceptedOffer = getOrder() && 
        (getOrder().offerStatus === 'pending' || getOrder().offerStatus === 'accepted');

    const isRentalActive = getOrder() && getOrder().status === 'active';

    useEffect(() => {
        if (!user) {
            navigate('/login');
        } else {
            fetchChats();
        }
    }, [user, navigate]);

    useEffect(() => {
        if (!user) return;
    
        socketRef.current = io('http://localhost:3001', {
            auth: { token: user.token },
            transports: ['websocket', 'polling'],
        });
    
        socketRef.current.on('connect', () => {
            console.log('Connected to WebSocket server');
        });
    
        socketRef.current.on('online_users', (users) => {
            setOnlineUsers(users);
        });
    
        socketRef.current.on('receive_message', (message) => {
            console.log('Received message via WebSocket:', message);
    
            setSelectedChat((prevChat) => {
                const isMessageAlreadyAdded = prevChat?.messages?.some(msg => msg.id === message.id);
                if (!isMessageAlreadyAdded) {
                    return {
                        ...prevChat,
                        messages: [...(prevChat?.messages || []), message],
                    };
                } else {
                    return prevChat;
                }
            });
        });

        socketRef.current.on('update_message', (updatedMessage) => {
            console.log('Updated message via WebSocket:', updatedMessage);
            
            setSelectedChat((prevChat) => {
                const updatedMessages = prevChat?.messages?.map(msg => 
                    msg.id === updatedMessage.id ? updatedMessage : msg
                );

                return {
                    ...prevChat,
                    messages: updatedMessages,
                };
            });
        });

        socketRef.current.on('new_offer', (offer) => {
            console.log('New offer received via WebSocket:', offer);
    
            setSelectedChat((prevChat) => {
                if (!prevChat) return prevChat; // Ensure the chat is already selected
    
                const isOfferAlreadyAdded = prevChat.messages.some(message => message.id === offer.orderid);
    
                if (!isOfferAlreadyAdded) {
                    const content = `Made offer: $${offer.offerAmount}`;
                    
                    return {
                        ...prevChat,
                        messages: [...(prevChat.messages || []), {
                            id: offer.orderid,
                            sender_id: offer.renterId,
                            content,
                            createdAt: offer.createdAt || new Date().toISOString(),
                            type: 'offer'
                        }],
                        Orders: [...prevChat.Orders, offer],
                    };
                } else {
                    return prevChat;
                }
            });
        });

        socketRef.current.on('update_offer', ({ order, message }) => {
            console.log('Offer updated via WebSocket:', order, message);
        
            setSelectedChat((prevChat) => {
                if (!prevChat) return prevChat;
        
                // Update the Orders array
                const updatedOrders = prevChat.Orders?.map(o => o.orderid === order.orderid ? order : o) || [order];
        
                // Update the Messages array
                const updatedMessages = prevChat.messages?.some(msg => msg.id === message.id)
                    ? prevChat.messages.map(msg => msg.id === message.id ? message : msg)
                    : [...prevChat.messages, {
                        ...message,
                        sender_id: message.sender_id,
                    }];

                return {
                    ...prevChat,
                    Orders: updatedOrders,
                    messages: updatedMessages,
                };
            });
        });
        
        
        socketRef.current.on('delete_message', ({ id }) => {
            setSelectedChat((prevChat) => ({
                ...prevChat,
                messages: prevChat.messages.filter((msg) => msg.id !== id),
            }));
        });

        socketRef.current.on('connect_error', (error) => {
            console.error('WebSocket connection error:', error);
        });

        socketRef.current.on('disconnect', (reason) => {
            console.log('Disconnected from WebSocket server:', reason);
        });

        return () => {
            socketRef.current.disconnect();
        };
    }, [user]);

    const fetchProfilePicture = async (userID) => {
        try {
            if (profilePictures[userID]) {
                return profilePictures[userID];
            }

            const response = await axios.post('http://localhost:3001/api/messages/profile-picture', { userID });
            const profilePic = response.data.profilePic || defaultProfilePicture;
            setProfilePictures(prev => ({ ...prev, [userID]: profilePic }));
            return profilePic;
        } catch (error) {
            console.error('Error fetching profile picture:', error);
            return defaultProfilePicture;
        }
    };

    const fetchItemImage = async (listing_id) => {
        try {
            if (itemImages[listing_id]) {
                return itemImages[listing_id];
            }
    
            const response = await axios.get(`http://localhost:3001/items/${listing_id}`);
            const itemData = response.data;
    
            if (itemData.images && itemData.images.length > 0) {
                const byteArray = new Uint8Array(itemData.images[0].image.data);
                const blob = new Blob([byteArray], { type: 'image/jpeg' });
    
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64String = reader.result;
                    setItemImages((prev) => ({ ...prev, [listing_id]: base64String }));
                };
                reader.readAsDataURL(blob);
            }
    
        } catch (error) {
            console.error('Error fetching item image:', error);
            return null;
        }
    };
    
    const fetchChats = async () => {
        if (!user.token) {
            console.error('No user token found');
            return;
        }
    
        try {
            const response = await axios.get('http://localhost:3001/api/messages', {
                headers: { Authorization: `Bearer ${user.token}` },
            });
    
            const chatsWithPictures = await Promise.all(
                response.data.map(async (chat) => {
                    const otherUserID = chat.user1.userID === user.userID ? chat.user2.userID : chat.user1.userID;
                    const profilePic = await fetchProfilePicture(otherUserID);
                    const itemImage = await fetchItemImage(chat.listing_id); // Fetch item image
    
                    return {
                        ...chat,
                        profilePic,
                        itemImage, // Include item image
                    };
                })
            );
    
            setChats(chatsWithPictures);
        } catch (error) {
            console.error('Error fetching chats:', error);
        }
    };
    
    const handleSelectChat = async (chat) => {
        setSelectedChat(null);
    
        try {
            const response = await axios.get(
                `http://localhost:3001/api/messages/conversation/${chat.room_id}`,
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );
    
            const fetchedChat = response.data;
    
            const receiverID = fetchedChat.user1?.userID === user.userID ? fetchedChat.user2?.userID : fetchedChat.user1?.userID;
            const profilePic = await fetchProfilePicture(receiverID);
    
            // Ensure image is fetched when selecting a chat
            const itemImage = await fetchItemImage(fetchedChat.Item?.listing_id);
    
            setSelectedChat({
                ...fetchedChat,
                messages: fetchedChat.Messages,
                receiver: fetchedChat.user1?.userID === user.userID ? fetchedChat.user2 : fetchedChat.user1,
                listing: fetchedChat.Item,
                Orders: fetchedChat.Orders,
                profilePic,
                itemImage, // Ensure image is included for selected chat
            });
    
            if (socketRef.current) {
                socketRef.current.emit('join_room', chat.room_id);
            }
    
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };
    
    const sendMessage = async () => {
        if (!selectedChat || !newMessage.trim()) return;
        const roomId = selectedChat.room_id;
        if (!selectedChat.receiver) {
            console.error('Selected chat receiver is undefined');
            return;
        }

        try {
            if (editingMessageId) {
                // Edit existing message
                const response = await axios.put(
                    `http://localhost:3001/api/messages/${editingMessageId}`,
                    { content: newMessage },
                    {
                        headers: { Authorization: `Bearer ${user.token}` },
                    }
                );

                // Emit the updated message via WebSocket
                socketRef.current.emit('update_message', response.data.updatedMessage);

                setEditingMessageId(null); // Reset editing state
            } else {
                // Create new message
                const response = await axios.post(
                    'http://localhost:3001/api/messages',
                    {
                        content: newMessage,
                        receiver_id: selectedChat.receiver?.userID || null,
                        listing_id: selectedChat.listing?.listing_id || null,
                    },
                    {
                        headers: { Authorization: `Bearer ${user.token}` },
                    }
                );
                socketRef.current.emit('receive_message', response.data.newMessage);
            }

            setNewMessage('');
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const deleteMessage = async (messageId) => {
        try {
            await axios.delete(`http://localhost:3001/api/messages/${messageId}`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });

            // Update UI to remove the message
            setSelectedChat((prevChat) => ({
                ...prevChat,
                messages: prevChat.messages.filter((msg) => msg.id !== messageId),
            }));
            socketRef.current.emit('delete_message', { id: messageId });
        } catch (error) {
            console.error('Error deleting message:', error);
        }
    };

    const makeOffer = async () => {
        if (!selectedChat || !offerAmount.trim()) return;

        try {
            const response = await axios.post(
                'http://localhost:3001/orders',
                {
                    listingId: selectedChat.listing.listing_id,
                    renterId: user.userID,
                    renteeId: selectedChat.receiver.userID,
                    room_id: selectedChat.room_id,
                    offerAmount: parseInt(offerAmount, 10),
                    offerStatus: 'pending',
                },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            setSelectedChat((prevChat) => {
                const isOfferAlreadyAdded = prevChat.messages.some(message => message.id === response.data.orderid);

                if (!isOfferAlreadyAdded) {
                    const content = `Made offer: $${response.data.offerAmount}`;
                    
                    return {
                        ...prevChat,
                        messages: [...(prevChat.messages || []), {
                            id: response.data.orderid,
                            sender_id: response.data.renterId,
                            content,
                            createdAt: new Date().toISOString(),
                            type: 'offer'
                        }],
                        Orders: [...prevChat.Orders, response.data],
                    };
                } else {
                    return prevChat;
                }
            });

            setOfferAmount('');

            socketRef.current.emit('new_offer', response.data);

            console.log('Offer made:', response.data);

        } catch (error) {
            console.error('Error making offer:', error);
        }
    };

    const editOffer = async () => {
        const order = getOrder();
        if (!selectedChat || !order) return;

        try {
            // Step 1: Update the existing offer in the database
            const response = await axios.put(
                `http://localhost:3001/orders/${order.orderid}`,
                { offerAmount: parseInt(offerAmount, 10), offerStatus: 'pending' },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            // Step 2: Create a new message reflecting the update
            const newMessage = await axios.post(
                'http://localhost:3001/api/messages',
                {
                    content: `Offer edited, New Offer: $${response.data.offerAmount}`,
                    sender_id: user.userID,
                    receiver_id: selectedChat.receiver?.userID || null,
                    room_id: selectedChat.room_id,
                    type: 'offer',
                    listing_id: selectedChat.listing?.listing_id || null, // Ensure listing_id is included
                },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            // Step 3: Update the state with the new offer and message
            setSelectedChat((prevChat) => {
                return {
                    ...prevChat,
                    messages: [...(prevChat.messages || []), newMessage.data.newMessage],
                    Orders: [...prevChat.Orders, response.data], // Update Orders array
                };
            });

            // Step 4: Send the updated message via WebSocket
            socketRef.current.emit('update_offer', {
                order: response.data,
                message: newMessage.data.newMessage,
            });

            setOfferAmount('');  // Clear the input field

            console.log('Offer updated and message sent:', response.data);

        } catch (error) {
            console.error('Error updating offer:', error);
        }
    };

    const cancelOffer = async () => {
        const order = getOrder();
        if (!selectedChat || !order) return;

        try {
            const response = await axios.put(
                `http://localhost:3001/orders/${order.orderid}`,
                { offerStatus: 'cancelled' },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            const newMessage = await axios.post(
                'http://localhost:3001/api/messages',
                {
                    content: 'Offer cancelled',
                    sender_id: user.userID,
                    receiver_id: selectedChat.receiver?.userID || null,
                    room_id: selectedChat.room_id,
                    type: 'offer',
                    listing_id: selectedChat.listing?.listing_id || null, // Ensure listing_id is included
                },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            setSelectedChat((prevChat) => {
                return {
                    ...prevChat,
                    messages: [...(prevChat.messages || []), newMessage.data.newMessage],
                    Orders: [...prevChat.Orders, response.data], // Update Orders array
                };
            });

            socketRef.current.emit('update_offer', {
                order: response.data,
                message: newMessage.data.newMessage,
            });

            console.log('Offer cancelled and message sent:', response.data);

        } catch (error) {
            console.error('Error cancelling offer:', error);
        }
    };

    const acceptOffer = async () => {
        const order = getOrder();
        if (!selectedChat || !order) return;

        try {
            const response = await axios.put(
                `http://localhost:3001/orders/${order.orderid}`,
                { offerStatus: 'accepted', status: 'active' },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            const newMessage = await axios.post(
                'http://localhost:3001/api/messages',
                {
                    content: `Offer accepted: $${response.data.offerAmount}`,
                    sender_id: user.userID,
                    receiver_id: selectedChat.receiver?.userID || null,
                    room_id: selectedChat.room_id,
                    type: 'offer',
                    listing_id: selectedChat.listing?.listing_id || null, // Ensure listing_id is included
                },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            setSelectedChat((prevChat) => {
                return {
                    ...prevChat,
                    messages: [...(prevChat.messages || []), newMessage.data.newMessage],
                    Orders: [...prevChat.Orders, response.data], // Update Orders array
                };
            });

            socketRef.current.emit('update_offer', {
                order: response.data,
                message: newMessage.data.newMessage,
            });

            console.log('Offer accepted and message sent:', response.data);

        } catch (error) {
            console.error('Error accepting offer:', error);
        }
    };

    const declineOffer = async () => {
        const order = getOrder();
        if (!selectedChat || !order) return;

        try {
            const response = await axios.put(
                `http://localhost:3001/orders/${order.orderid}`,
                { offerStatus: 'declined' },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            const newMessage = await axios.post(
                'http://localhost:3001/api/messages',
                {
                    content: `Offer declined: $${response.data.offerAmount}`,
                    sender_id: selectedChat.receiver?.userID || user.userID, // Rentee sends the decline message
                    receiver_id: order.renterId,
                    room_id: selectedChat.room_id,
                    type: 'offer',
                    listing_id: selectedChat.listing?.listing_id || null, // Ensure listing_id is included
                },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            setSelectedChat((prevChat) => {
                return {
                    ...prevChat,
                    messages: [...(prevChat.messages || []), newMessage.data.newMessage],
                    Orders: [...prevChat.Orders, response.data], // Update Orders array
                };
            });

            socketRef.current.emit('update_offer', {
                order: response.data,
                message: newMessage.data.newMessage,
            });

            console.log('Offer declined and message sent:', response.data);

        } catch (error) {
            console.error('Error declining offer:', error);
        }
    };

    const completeRental = async () => {
        const order = getOrder();
        if (!selectedChat || !order) return;

        try {
            const response = await axios.put(
                `http://localhost:3001/orders/${order.orderid}`,
                { status: 'completed' },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            const newMessage = await axios.post(
                'http://localhost:3001/api/messages',
                {
                    content: `Rental completed! Leave a review!`,
                    sender_id: user.userID,
                    receiver_id: selectedChat.receiver?.userID || null,
                    room_id: selectedChat.room_id,
                    type: 'offer',
                    listing_id: selectedChat.listing?.listing_id || null, // Ensure listing_id is included
                },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            setSelectedChat((prevChat) => {
                return {
                    ...prevChat,
                    messages: [...(prevChat.messages || []), newMessage.data.newMessage],
                    Orders: [...prevChat.Orders, response.data], // Update Orders array
                };
            });

            socketRef.current.emit('update_offer', {
                order: response.data,
                message: newMessage.data.newMessage,
            });

            console.log('Rental completed and message sent:', response.data);

        } catch (error) {
            console.error('Error completing rental:', error);
        }
    };

    const cancelRental = async () => {
        const order = getOrder();
        if (!selectedChat || !order) return;

        try {
            const response = await axios.put(
                `http://localhost:3001/orders/${order.orderid}`,
                { status: 'cancelled' },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            const newMessage = await axios.post(
                'http://localhost:3001/api/messages',
                {
                    content: `Rental cancelled`,
                    sender_id: user.userID,
                    receiver_id: selectedChat.receiver?.userID || null,
                    room_id: selectedChat.room_id,
                    type: 'offer',
                    listing_id: selectedChat.listing?.listing_id || null, // Ensure listing_id is included
                },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            setSelectedChat((prevChat) => {
                return {
                    ...prevChat,
                    messages: [...(prevChat.messages || []), newMessage.data.newMessage],
                    Orders: [...prevChat.Orders, response.data], // Update Orders array
                };
            });

            socketRef.current.emit('update_offer', {
                order: response.data,
                message: newMessage.data.newMessage,
            });

            console.log('Rental cancelled and message sent:', response.data);

        } catch (error) {
            console.error('Error cancelling rental:', error);
        }
    };

    const renderLatestMessage = (chat) => {
        if (!chat.messages || chat.messages.length === 0) {
            return '';
        }
        const latestMessage = chat.messages[chat.messages.length - 1];
        return `${latestMessage.sender?.username || 'Unknown'}: ${latestMessage.content}`;
    };

    const filteredChats = chats.filter((chat) => {
        const otherUser = chat.user1?.userID === user.userID ? chat.user2 : chat.user1;
        const matchesUsername = otherUser?.username?.toLowerCase()?.includes(searchTerm.toLowerCase());
        const matchesListing = chat.Item?.name?.toLowerCase()?.includes(searchTerm.toLowerCase());
        const matchesMessages = chat.messages?.some(msg => msg.content?.toLowerCase()?.includes(searchTerm.toLowerCase()));
        return matchesUsername || matchesListing || matchesMessages;
    });

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setIsSearchActive(e.target.value.length >= 3);
    };

    const handleBackToInbox = () => {
        setIsSearchActive(false);
        setSearchTerm('');
    };

    const [contextMenu, setContextMenu] = useState({
        visible: false,
        x: 0,
        y: 0,
        messageId: null,
        isSender: false,
        messageContent: ''
    });

    useEffect(() => {
        const handleClick = () => {
            setContextMenu({ ...contextMenu, visible: false });
        };

        document.addEventListener('click', handleClick);
        return () => {
            document.removeEventListener('click', handleClick);
        };
    }, [contextMenu]);

    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);
        const roomId = urlParams.get('room_id');

        if (roomId && chats.length > 0) {
            const chatToSelect = chats.find(chat => chat.room_id === parseInt(roomId));
            if (chatToSelect) {
                handleSelectChat(chatToSelect);
            }
        }
    }, [location.search, chats]);

    // Function to show the success pop-up and hide it after a delay
    const showSuccessPopupMessage = () => {
        setShowSuccessPopup(true);
        setTimeout(() => setShowSuccessPopup(false), 3000);
    };

    return (
        <div className="flex h-screen bg-gray-100">
            <div className="w-1/4 bg-white p-4 overflow-y-auto">
                <h2 className="text-2xl font-bold mb-4">Inbox</h2>
                <div className="relative mb-4">
                    <input
                        type="text"
                        placeholder="Search listings or usernames"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        className="w-full p-2 border rounded"
                    />
                    <span className="absolute top-2 right-2 text-gray-400">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                        >
                            <path
                                fillRule="evenodd"
                                d="M8 4a6 6 0 100 12 6 6 0 000-12zM2 8a6 6 0 1110.29 3.71l4.32 4.32a1 1 0 11-1.42 1.42l-4.32-4.32A6 6 0 012 8z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </span>
                </div>
                {isSearchActive && searchTerm ? (
                    <div>
                        <button onClick={handleBackToInbox} className="text-sm text-green-600 mb-2">Back to Inbox</button>
                        {filteredChats.length > 0 ? (
                            filteredChats.map((chat) => {
                                const otherUser = chat.user1?.userID === user.userID ? chat.user2 : chat.user1;
                                const highlightText = (text) => (
                                    <Highlighter
                                        highlightClassName="bg-yellow-300"
                                        searchWords={[searchTerm]}
                                        autoEscape={true}
                                        textToHighlight={text}
                                    />
                                );
                                return (
                                    <div
                                        key={`chat-${chat.room_id}`}
                                        className={classNames('p-4 mb-4 cursor-pointer border rounded flex items-center', {
                                            'bg-gray-300': selectedChat && selectedChat.room_id === chat.room_id,
                                            'bg-gray-100': !selectedChat || selectedChat.room_id !== chat.room_id,
                                        })}
                                        onClick={() => handleSelectChat(chat)}
                                    >
                                        <img src={profilePictures[otherUser?.userID] || defaultProfilePicture} alt="Profile" className="w-12 h-12 rounded-full mr-4" />
                                        <div>
                                            <h3 className="text-lg font-semibold">{highlightText(otherUser ? otherUser.username : 'User has been deleted')}</h3>
                                            <p className="text-sm text-gray-500">{highlightText(chat.Item?.name || 'Item has been deleted')}</p>
                                            <p className="text-sm">
                                                {highlightText(renderLatestMessage(chat))}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {chat.messages && chat.messages.length > 0
                                                    ? format(new Date(chat.messages[chat.messages.length - 1].createdAt), 'dd/MM')
                                                    : ''}
                                            </p>
                                        </div>
                                        {chat.unread_count > 0 && (
                                            <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs ml-auto">
                                                {chat.unread_count}
                                            </span>
                                        )}
                                    </div>
                                );
                            })
                        ) : (
                            <p className="text-gray-500">No chats found</p>
                        )}
                    </div>
                ) : (
                    chats.map((chat) => {
                        const otherUser = chat.user1?.userID === user.userID ? chat.user2 : chat.user1;
                        return (
                            <div
                                key={`chat-${chat.room_id}`}
                                className={classNames('p-4 mb-4 cursor-pointer border rounded flex items-center', {
                                    'bg-gray-300': selectedChat && selectedChat.room_id === chat.room_id,
                                    'bg-gray-100': !selectedChat || selectedChat.room_id !== chat.room_id,
                                })}
                                onClick={() => handleSelectChat(chat)}
                            >
                                <img src={profilePictures[otherUser?.userID] || defaultProfilePicture} alt="Profile" className="w-12 h-12 rounded-full mr-4" />
                                <div>
                                    <h3 className="text-lg font-semibold">{otherUser ? otherUser.username : 'User has been deleted'}</h3>
                                    <p className="text-sm text-gray-500">{chat.Item?.name || 'Item has been deleted'}</p>
                                    <p className="text-sm">{renderLatestMessage(chat)}</p>
                                    <p className="text-xs text-gray-500">
                                        {chat.messages && chat.messages.length > 0
                                            ? format(new Date(chat.messages[chat.messages.length - 1].createdAt), 'dd/MM')
                                            : ''}
                                    </p>
                                </div>
                                {chat.unread_count > 0 && (
                                    <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs ml-auto">
                                        {chat.unread_count}
                                    </span>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
            <div className="w-3/4 p-4 flex flex-col bg-white">
                {selectedChat ? (
                    <>
                        <div className="flex items-center mb-4">
                            <img src={profilePictures[selectedChat.receiver?.userID] || defaultProfilePicture} alt="Profile" className="w-12 h-12 rounded-full mr-4" />
                            <div>
                                <h2 className="text-xl font-bold">{selectedChat.receiver?.username || 'User has been deleted'}</h2>
                                <p className="text-sm text-gray-500">{selectedChat.receiver ? (onlineUsers.includes(selectedChat.receiver.userID) ? 'Online' : 'Offline') : 'User has been deleted'}</p>
                            </div>
                            <div className="ml-auto flex items-center">
                                {selectedChat.listing ? (
                                    <>
                                        <img
                                            src={selectedChat.itemImage}
                                            alt="Item"
                                            className="w-16 h-16 rounded-lg object-cover mr-4"
                                        />
                                        <div>
                                            <h3 className="text-lg font-bold">{selectedChat.listing?.name}</h3>
                                            <p className="text-sm text-gray-500">${selectedChat.listing?.price}</p>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-sm text-red-500">Item has been deleted</div>
                                )}
                            </div>
                        </div>
                        <div className="flex-grow overflow-y-auto p-4 border rounded relative flex flex-col space-y-2">
                            {(selectedChat.messages || []).map((message, index) => {
                                const currentDate = format(new Date(message.createdAt), 'MMMM d, yyyy');
                                const previousDate = index > 0 ? format(new Date(selectedChat.messages[index - 1].createdAt), 'MMMM d, yyyy') : null;
                                const showDate = currentDate !== previousDate;
    
                                return (
                                    <React.Fragment key={`message-${message.id}-${index}`}>
                                        {showDate && (
                                            <div className="text-center text-gray-500 my-4">
                                                {currentDate}
                                            </div>
                                        )}
                                        <div
                                            className={classNames('p-3 my-2 rounded-md inline-block max-w-max relative', {
                                                'bg-[#79BB91] text-white ml-auto': message.sender_id === user.userID,
                                                'bg-[#275B3A] text-white mr-auto': message.sender_id !== user.userID,
                                            })}
                                            style={{ maxWidth: '75%' }}
                                            onContextMenu={(e) => {
                                                if (message.type === 'text') { // Only allow editing/deleting for text messages
                                                    e.preventDefault();
                                                    setContextMenu({
                                                        visible: true,
                                                        x: e.pageX,
                                                        y: e.pageY,
                                                        messageId: message.id,
                                                        isSender: message.sender_id === user.userID,
                                                        messageContent: message.content,
                                                    });
                                                }
                                            }}
                                        >
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm whitespace-pre-line break-words">
                                                    {message.type === 'offer' 
                                                    ? (
                                                        <strong>{message.content}</strong>
                                                    ) 
                                                    : (
                                                        message.content
                                                    )}
                                                </p>
                                                <p className="text-xs text-gray-300 ml-2">
                                                    {message.createdAt ? format(new Date(message.createdAt), 'hh:mm a') : ''}
                                                </p>
                                            </div>
                                        </div>
                                    </React.Fragment>
                                );
                            })}
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="mt-4 flex">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                className="p-2 border rounded flex-grow"
                                placeholder="Type here..." // Updated placeholder
                            />
                            <button
                                type="submit"
                                className="ml-2 bg-green-900 text-white px-4 py-2 rounded flex items-center justify-center"
                            >
                                <FaPaperPlane /> {/* Paper airplane icon */}
                            </button>
                        </form>
    
                        {/* Rental Offer Management */}
                        {getOrder() && getOrder().renterId === user.userID && getOrder().offerStatus === 'pending' && (
                            <div className="mt-4 flex">
                                <input
                                    type="number"
                                    placeholder="Edit offer amount"
                                    value={offerAmount}
                                    onChange={(e) => setOfferAmount(parseInt(e.target.value, 10))}
                                    className="p-2 border rounded flex-grow"
                                />
                                <button onClick={editOffer} className="ml-2 bg-yellow-500 text-white px-4 py-2 rounded mr-2">Edit Offer</button>
                                <button onClick={cancelOffer} className="bg-red-500 text-white px-4 py-2 rounded">Cancel Offer</button>
                            </div>
                        )}
    
                        {getOrder() && getOrder().renteeId === user.userID && getOrder().offerStatus === 'pending' && (
                            <div className="mt-4">
                                <button onClick={acceptOffer} className="bg-green-500 text-white px-4 py-2 rounded mr-2">Accept Offer</button>
                                <button onClick={declineOffer} className="bg-red-500 text-white px-4 py-2 rounded">Decline Offer</button>
                            </div>
                        )}
    
                        {getOrder() && isRentalActive && getOrder().renteeId === user.userID && (
                            <div className="mt-4">
                                <button onClick={completeRental} className="bg-blue-500 text-white px-4 py-2 rounded mr-2">Complete Rental</button>
                                <button onClick={cancelRental} className="bg-red-500 text-white px-4 py-2 rounded">Cancel Rental</button>
                            </div>
                        )}
    
                        {/* Show Leave a Review button for both renter and rentee when the rental is completed */}
                        {getOrder() && getOrder().status === 'completed' && (
                            <>
                                {getOrder().renteeId === user.userID && !localStorage.getItem(`reviewSubmitted_${getOrder().orderid}`) && (
                                    <div className="mt-4">
                                        <button
                                            className="bg-yellow-500 text-white px-4 py-2 rounded"
                                            onClick={() => {
                                                setReviewOrderId(getOrder()?.orderid);
                                                setShowReviewPanel(true);
                                            }}
                                        >
                                            Leave a Review
                                        </button>
                                    </div>
                                )}
                                {getOrder().renterId === user.userID && !localStorage.getItem(`reviewSubmitted_${getOrder().orderid}`) && (
                                    <div className="mt-4">
                                        <button
                                            className="bg-yellow-500 text-white px-4 py-2 rounded"
                                            onClick={() => {
                                                setReviewOrderId(getOrder()?.orderid);
                                                setShowReviewPanel(true);
                                            }}
                                        >
                                            Leave a Review
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
    
                        {selectedChat.user1_id === user.userID && !hasPendingOrAcceptedOffer && getOrder()?.status !== 'completed' && (
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    makeOffer();
                                }}
                                className="mt-4 flex"
                            >
                                <input
                                    type="number"
                                    placeholder="Enter rental offer amount"
                                    value={offerAmount}
                                    onChange={(e) => setOfferAmount(e.target.value)}
                                    className="p-2 border rounded flex-grow"
                                />
                                <button
                                    type="submit"
                                    className="ml-2 bg-blue-500 text-white px-4 py-2 rounded"
                                >
                                    Make Offer
                                </button>
                            </form>
                        )}
    
                        {/* Render CreateReviewPanel as a Modal */}
                        <Modal
                            isOpen={showReviewPanel}
                            onRequestClose={() => setShowReviewPanel(false)}
                            contentLabel="Create Review"
                            className="fixed inset-0 flex items-center justify-center z-50"
                            overlayClassName="fixed inset-0 bg-black bg-opacity-50"
                        >
                            <CreateReviewPanel
                                orderId={reviewOrderId}
                                onReviewCreated={() => {
                                    setShowReviewPanel(false);
                                    fetchChats();
                                    showSuccessPopupMessage(); // Show the success pop-up when review is submitted
                                }}
                                onCancel={() => setShowReviewPanel(false)}
                            />
                        </Modal>

                        {/* Success Pop-up */}
                        {showSuccessPopup && (
                            <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center z-50 bg-gray-900 bg-opacity-50">
                                <div className="bg-white p-4 rounded shadow-lg">
                                    <h2 className="text-xl font-bold text-green-900 mb-2">Success</h2>
                                    <p>Review Submitted!</p>
                                    <button
                                        onClick={() => setShowSuccessPopup(false)}
                                        className="mt-4 bg-green-900 text-white px-4 py-2 rounded"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        )}

                    </>
                ) : (
                    <p className="text-gray-500">Select a chat to start messaging</p>
                )}
    
                {contextMenu.visible && (
                    <div
                        className="absolute bg-white border rounded shadow-lg"
                        style={{ top: contextMenu.y, left: contextMenu.x }}
                    >
                        {contextMenu.isSender && (
                            <>
                                <button
                                    onClick={() => {
                                        setNewMessage(contextMenu.messageContent);
                                        setEditingMessageId(contextMenu.messageId);
                                        setContextMenu({ ...contextMenu, visible: false });
                                    }}
                                    className="block px-4 py-2 text-left w-full text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => deleteMessage(contextMenu.messageId)}
                                    className="block px-4 py-2 text-left w-full text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    Delete
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chat;
