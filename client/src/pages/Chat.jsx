import React, { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import classNames from 'classnames';
import axios from 'axios';
import { io } from 'socket.io-client';
import useUserStore from '../components/userStore';
import { useNavigate, useLocation } from 'react-router-dom';
import Highlighter from 'react-highlight-words';

const Chat = () => {
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [editingText, setEditingText] = useState('');
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearchActive, setIsSearchActive] = useState(false);
    const user = useUserStore((state) => state.user);
    const navigate = useNavigate();
    const location = useLocation(); // Use this to access URL query params
    const socketRef = useRef(null);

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
            setSelectedChat((prevChat) => ({
                ...prevChat,
                messages: [...(prevChat.messages || []), message],
            }));
        });

        socketRef.current.on('delete_message', ({ id }) => {
            setSelectedChat((prevChat) => ({
                ...prevChat,
                messages: prevChat.messages.filter((msg) => msg.id !== id),
            }));
        });

        socketRef.current.on('update_message', (updatedMessage) => {
            setSelectedChat((prevChat) => ({
                ...prevChat,
                messages: prevChat.messages.map((msg) =>
                    msg.id === updatedMessage.id ? updatedMessage : msg
                ),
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

    const fetchChats = async () => {
        if (!user.token) {
            console.error('No user token found');
            return;
        }

        try {
            const response = await axios.get('http://localhost:3001/api/messages', {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setChats(response.data);
        } catch (error) {
            console.error('Error fetching chats:', error);
        }
    };

    const handleSelectChat = async (chat) => {
        setSelectedChat({ ...chat, messages: [] });

        try {
            const response = await axios.get(
                `http://localhost:3001/api/messages/conversation/${chat.room_id}`,
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );

            const fetchedChat = response.data;

            setSelectedChat({
                ...fetchedChat,
                messages: fetchedChat.Messages,
                receiver: fetchedChat.user1?.userID === user.userID ? fetchedChat.user2 : fetchedChat.user1,
                listing: fetchedChat.Item,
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
            await axios.post(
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
        } catch (error) {
            console.error('Error deleting message:', error);
        }
    };

    const updateMessage = async (messageId, newText) => {
        try {
            const response = await axios.put(
                `http://localhost:3001/api/messages/${messageId}`,
                { content: newText },
                {
                    headers: { Authorization: `Bearer ${user.token}` },
                }
            );
            const updatedMessage = response.data.updatedMessage;

            setEditingMessageId(null);
            setEditingText('');

            socketRef.current.emit('update_message', updatedMessage);
        } catch (error) {
            console.error('Error updating message:', error);
        }
    };

    const renderLatestMessage = (chat) => {
        if (!chat.messages || chat.messages.length === 0) {
            return '';
        }
        const latestMessage = chat.messages[chat.messages.length - 1];
        return `${latestMessage.sender?.username || 'Unknown'}: ${latestMessage.content}`;
    };

    const startEditingMessage = (messageId, messageContent) => {
        setEditingMessageId(messageId);
        setEditingText(messageContent);
    };

    const handleEditingTextChange = (e) => {
        setEditingText(e.target.value);
    };

    const handleUpdateMessage = () => {
        if (editingText.trim()) {
            updateMessage(editingMessageId, editingText);
        }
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
        // Fetch chat room from URL if provided
        const urlParams = new URLSearchParams(location.search);
        const roomId = urlParams.get('room_id');

        if (roomId && chats.length > 0) {
            const chatToSelect = chats.find(chat => chat.room_id === parseInt(roomId));
            if (chatToSelect) {
                handleSelectChat(chatToSelect);
            }
        }
    }, [location.search, chats]);

    return (
        <div className="flex h-screen bg-gray-100">
            <div className="w-1/4 bg-white p-4 overflow-y-auto">
                <h2 className="text-2xl font-bold mb-4">Inbox</h2>
                <div className="relative mb-4">
                    <input
                        type="text"
                        placeholder="Search messages, listings, usernames"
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
                            filteredChats.map((chat, index) => {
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
                                        key={chat.room_id || index}
                                        className={classNames('p-4 mb-4 cursor-pointer border rounded flex items-center', {
                                            'bg-gray-300': selectedChat && selectedChat.room_id === chat.room_id,
                                            'bg-gray-100': !selectedChat || selectedChat.room_id !== chat.room_id,
                                        })}
                                        onClick={() => handleSelectChat(chat)}
                                    >
                                        <img src={otherUser?.profilePicture || "https://via.placeholder.com/150"} alt="Profile" className="w-12 h-12 rounded-full mr-4" />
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
                    chats.map((chat, index) => {
                        const otherUser = chat.user1?.userID === user.userID ? chat.user2 : chat.user1;
                        return (
                            <div
                                key={chat.room_id || index}
                                className={classNames('p-4 mb-4 cursor-pointer border rounded flex items-center', {
                                    'bg-gray-300': selectedChat && selectedChat.room_id === chat.room_id,
                                    'bg-gray-100': !selectedChat || selectedChat.room_id !== chat.room_id,
                                })}
                                onClick={() => handleSelectChat(chat)}
                            >
                                <img src={otherUser?.profilePicture || "https://via.placeholder.com/150"} alt="Profile" className="w-12 h-12 rounded-full mr-4" />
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
                            <img src={selectedChat.receiver?.profilePicture || "https://via.placeholder.com/150"} alt="Profile" className="w-12 h-12 rounded-full mr-4" />
                            <div>
                                <h2 className="text-xl font-bold">{selectedChat.receiver?.username || 'User has been deleted'}</h2>
                                <p className="text-sm text-gray-500">{selectedChat.receiver ? (onlineUsers.includes(selectedChat.receiver.userID) ? 'Online' : 'Offline') : 'User has been deleted'}</p>
                            </div>
                            <div className="ml-auto flex items-center">
                                {selectedChat.listing ? (
                                    <>
                                        <img src={`data:image/jpeg;base64,${selectedChat.listing?.image}`} alt="Item" className="w-12 h-12 rounded-full mr-4" />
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
                                    <React.Fragment key={message.id || index}>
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
                                                e.preventDefault();
                                                setContextMenu({
                                                    visible: true,
                                                    x: e.pageX,
                                                    y: e.pageY,
                                                    messageId: message.id,
                                                    isSender: message.sender_id === user.userID,
                                                    messageContent: message.content,
                                                });
                                            }}
                                        >
                                            {editingMessageId === message.id ? (
                                                <>
                                                    <input
                                                        type="text"
                                                        value={editingText}
                                                        onChange={handleEditingTextChange}
                                                        className="p-1 border rounded w-full"
                                                        style={{
                                                            backgroundColor: '#72A986',
                                                            border: '1px solid #72A986',
                                                            boxShadow: 'inset 0 1px 5px rgba(0, 0, 0, 0.1)'
                                                        }}
                                                    />
                                                    <button
                                                        onClick={handleUpdateMessage}
                                                        className="ml-2 text-blue-700 text-xs"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingMessageId(null)}
                                                        className="ml-2 text-red-500 text-xs"
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <div className="flex items-center justify-between">
                                                    <p className="text-sm whitespace-pre-line break-words">{message.content}</p>
                                                    <p className="text-xs text-gray-300 ml-2">
                                                        {message.createdAt ? format(new Date(message.createdAt), 'hh:mm a') : ''}
                                                    </p>
                                                </div>
                                            )}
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
                            />
                            <button
                                type="submit"
                                className="ml-2 bg-green-900 text-white px-4 py-2 rounded"
                            >
                                Send
                            </button>
                        </form>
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
                                    onClick={() => startEditingMessage(contextMenu.messageId, contextMenu.messageContent)}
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
