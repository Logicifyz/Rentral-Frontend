import React, { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns'; // Library for date formatting
import classNames from 'classnames'; // Library for conditional class names
import axios from 'axios'; // Library for making HTTP requests
import { io } from 'socket.io-client'; // Library for WebSocket connections
import useUserStore from '../components/userStore'; // Custom hook for user state
import { useNavigate } from 'react-router-dom'; // Hook for navigation

// Main Chat component
const Chat = () => {
  const [chats, setChats] = useState([]); // State to store chat list
  const [selectedChat, setSelectedChat] = useState(null); // State to store the currently selected chat
  const [newMessage, setNewMessage] = useState(''); // State to store the new message input
  const [editingMessageId, setEditingMessageId] = useState(null); // State to store the ID of the message being edited
  const [editingText, setEditingText] = useState(''); // State to store the text of the message being edited
  const user = useUserStore((state) => state.user); // Retrieve the current user from the user store
  const navigate = useNavigate(); // Hook to programmatically navigate
  const socketRef = useRef(null); // Ref to store the WebSocket connection

  // Effect to check user authentication and fetch chats
  useEffect(() => {
    if (!user) {
      navigate('/login'); // Redirect to login if user is not authenticated
    } else {
      fetchChats(); // Fetch chats if user is authenticated
    }
  }, [user, navigate]);

  // Effect to initialize WebSocket connection and set up event handlers
  useEffect(() => {
    if (!user || !selectedChat) return;

    // Initialize WebSocket connection
    socketRef.current = io('http://localhost:3001', {
      auth: { token: user.token }, // Authenticate with token
    });

    socketRef.current.on('connect', () => {
      console.log('Connected to WebSocket server');
      socketRef.current.emit('join_room', selectedChat.room_id); // Join the chat room
    });

    socketRef.current.on('receive_message', (message) => {
      console.log('Received message via WebSocket:', message);
      setSelectedChat((prevChat) => ({
        ...prevChat,
        messages: [...(prevChat.messages || []), message], // Add new message to selected chat
      }));
    });

    socketRef.current.on('delete_message', ({ id }) => {
      setSelectedChat((prevChat) => ({
        ...prevChat,
        messages: prevChat.messages.filter((msg) => msg.id !== id), // Remove deleted message from selected chat
      }));
    });

    socketRef.current.on('update_message', (updatedMessage) => {
      setSelectedChat((prevChat) => ({
        ...prevChat,
        messages: prevChat.messages.map((msg) =>
          msg.id === updatedMessage.id ? updatedMessage : msg // Replace updated message in selected chat
        ),
      }));
    });

    socketRef.current.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error); // Log connection error
    });

    socketRef.current.on('disconnect', (reason) => {
      console.log('Disconnected from WebSocket server:', reason); // Log disconnection
    });

    return () => {
      socketRef.current.emit('leave_room', selectedChat.room_id); // Leave the chat room
      socketRef.current.disconnect(); // Disconnect from WebSocket server
    };
  }, [user, selectedChat]);

  // Function to fetch chats from the API
  const fetchChats = async () => {
    if (!user.token) {
      console.error('No user token found');
      return;
    }

    try {
      const response = await axios.get('http://localhost:3001/api/messages', {
        headers: { Authorization: `Bearer ${user.token}` }, // Authenticate API request with token
      });
      setChats(response.data); // Update state with fetched chats
    } catch (error) {
      console.error('Error fetching chats:', error); // Log error if fetch fails
    }
  };

  // Function to handle chat selection and fetch messages
  const handleSelectChat = async (chat) => {
    console.log('Selected chat:', chat); // Debugging: Log selectedChat
    setSelectedChat({ ...chat, messages: [] }); // Set the selected chat with default empty messages array

    try {
      const response = await axios.get(
        `http://localhost:3001/api/messages/conversation/${chat.room_id}`,
        {
          headers: { Authorization: `Bearer ${user.token}` }, // Authenticate API request with token
        }
      );
      const fetchedChat = response.data;

      console.log('Fetched chat:', fetchedChat); // Debugging: Log fetched chat

      setSelectedChat({
        ...fetchedChat,
        messages: fetchedChat.Messages, // Set messages from fetched chat
        receiver: fetchedChat.user1.userID === user.userID ? fetchedChat.user2 : fetchedChat.user1, // Set receiver based on userID
      });

      // Join the WebSocket room for the selected chat
      if (socketRef.current) {
        socketRef.current.emit('join_room', chat.room_id);
      }
    } catch (error) {
      console.error('Error fetching messages:', error); // Log error if fetch fails
    }
  };

  // Function to send a new message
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
          receiver_id: selectedChat.receiver.userID, // Send to receiver in the selected chat
        },
        {
          headers: { Authorization: `Bearer ${user.token}` }, // Authenticate API request with token
        }
      );

      setNewMessage(''); // Clear input field
    } catch (error) {
      console.error('Error sending message:', error); // Log error if send fails
    }
  };

  // Function to delete a message
  const deleteMessage = async (messageId) => {
    try {
      await axios.delete(`http://localhost:3001/api/messages/${messageId}`, {
        headers: { Authorization: `Bearer ${user.token}` }, // Authenticate API request with token
      });
    } catch (error) {
      console.error('Error deleting message:', error); // Log error if delete fails
    }
  };

  // Function to update a message
  const updateMessage = async (messageId, newText) => {
    try {
      const response = await axios.put(
        `http://localhost:3001/api/messages/${messageId}`,
        { content: newText },
        {
          headers: { Authorization: `Bearer ${user.token}` }, // Authenticate API request with token
        }
      );
      const updatedMessage = response.data.updatedMessage;

      setEditingMessageId(null); // Clear editing state
      setEditingText(''); // Clear input field

      // Emit update message via WebSocket
      socketRef.current.emit('update_message', updatedMessage);
    } catch (error) {
      console.error('Error updating message:', error); // Log error if update fails
    }
  };

  // Function to render the latest message in chat list
  const renderLatestMessage = (chat) => {
    if (!chat.messages || chat.messages.length === 0) {
      return '';
    }
    const latestMessage = chat.messages[chat.messages.length - 1];
    return `${latestMessage.sender?.username || 'Unknown'}: ${latestMessage.content}`; // Display the latest message in chat list
  };

  // Function to start editing a message
  const startEditingMessage = (messageId, messageContent) => {
    setEditingMessageId(messageId); // Set the ID of the message being edited
    setEditingText(messageContent); // Set the text of the message being edited
  };

  // Function to handle text change in editing input
  const handleEditingTextChange = (e) => {
    setEditingText(e.target.value); // Update state with new text
  };

  // Function to update message on save
  const handleUpdateMessage = () => {
    if (editingText.trim()) {
      updateMessage(editingMessageId, editingText); // Update message if new text is valid
    }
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

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-1/4 bg-white p-4 overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">Chat</h2>
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search"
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
        {chats.map((chat, index) => (
          <div
            key={chat.room_id || index}
            className={classNames('p-4 mb-4 cursor-pointer border rounded flex items-center', {
              'bg-gray-300': selectedChat && selectedChat.room_id === chat.room_id,
              'bg-gray-100': !selectedChat || selectedChat.room_id !== chat.room_id,
            })}
            onClick={() => handleSelectChat(chat)}
          >
            <img src={chat.receiver?.profilePicture || "https://via.placeholder.com/150"} alt="Profile" className="w-12 h-12 rounded-full mr-4" />
            <div>
              <h3 className="text-lg font-semibold">{chat.user1.userID === user.userID ? chat.user2.username : chat.user1.username}</h3>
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
        ))}
      </div>
      <div className="w-3/4 p-4 flex flex-col bg-white">
        {selectedChat ? (
          <>
            <div className="flex items-center mb-4">
              <img src={selectedChat.receiver?.profilePicture || "https://via.placeholder.com/150"} alt="Profile" className="w-12 h-12 rounded-full mr-4" />
              <div>
                <h2 className="text-xl font-bold">{selectedChat.receiver?.username}</h2>
                <p className="text-sm text-gray-500">Online 3 hours ago</p>
              </div>
              <div className="ml-auto flex items-center">
                <img src="https://via.placeholder.com/100" alt="Item" className="w-12 h-12 rounded-full mr-4" />
                <div>
                  <h3 className="text-lg font-bold">Air Fryer</h3>
                  <p className="text-sm text-gray-500">$15 / Day</p>
                </div>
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
                        // Styling for the sender's messages
                        'bg-[#79BB91] text-white ml-auto': message.sender_id === user.userID,
                        // Styling for the receiver's messages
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
                          />
                          <button
                            onClick={handleUpdateMessage}
                            className="ml-2 text-blue-500 text-xs"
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
