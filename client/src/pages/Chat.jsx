import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import classNames from 'classnames';
import axios from 'axios';
import { io } from 'socket.io-client';
import useUserStore from '../components/userStore';
import { useNavigate } from 'react-router-dom';

const Chat = () => {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const user = useUserStore((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login'); // Redirect to login if user is not authenticated
    } else {
      fetchChats();
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!user) return;

    const socket = io('http://localhost:3001', {
      auth: { token: user.token },
    });

    socket.on('connect', () => {
      console.log('Connected to WebSocket server');
    });

    socket.on('receive_message', (message) => {
      updateChatWithNewMessage(message);
    });

    socket.on('delete_message', ({ id }) => {
      updateChatWithDeletedMessage(id);
    });

    socket.on('update_message', (updatedMessage) => {
      updateChatWithUpdatedMessage(updatedMessage);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
    });

    return () => {
      socket.disconnect();
    };
  }, [user, selectedChat]);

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
    setSelectedChat(chat);
    try {
      const response = await axios.get(
        `http://localhost:3001/api/messages/conversation/${chat.receiver.id}`,
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      setSelectedChat((prevChat) => ({
        ...prevChat,
        messages: response.data,
      }));
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!selectedChat || !newMessage.trim()) return;
    const receiverId = selectedChat.receiver.id;
    try {
      const response = await axios.post(
        'http://localhost:3001/api/messages',
        {
          content: newMessage,
          receiver_id: receiverId,
        },
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      const newMessageObject = response.data.newMessage;
      console.log('Sent message:', newMessageObject);

      // Do not update state here, let WebSocket handle the update

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const updateChatWithNewMessage = (message) => {
    setChats((prevChats) => {
      const updatedChats = prevChats.map((chat) => {
        if (
          chat.receiver.id === message.sender_id ||
          chat.receiver.id === message.receiver_id
        ) {
          return {
            ...chat,
            messages: [...(chat.messages || []), message],
          };
        }
        return chat;
      });
      return updatedChats;
    });

    if (selectedChat && (selectedChat.receiver.id === message.sender_id || selectedChat.receiver.id === message.receiver_id)) {
      setSelectedChat((prevChat) => ({
        ...prevChat,
        messages: [...(prevChat.messages || []), message],
      }));
    }
  };

  const updateChatWithDeletedMessage = (id) => {
    setSelectedChat((prevChat) => ({
      ...prevChat,
      messages: prevChat.messages.filter((msg) => msg.id !== id),
    }));
    setChats((prevChats) =>
      prevChats.map((chat) => ({
        ...chat,
        messages: chat.messages.filter((msg) => msg.id !== id),
      }))
    );
  };

  const updateChatWithUpdatedMessage = (updatedMessage) => {
    setSelectedChat((prevChat) => ({
      ...prevChat,
      messages: prevChat.messages.map((msg) =>
        msg.id === updatedMessage.id ? updatedMessage : msg
      ),
    }));
    setChats((prevChats) =>
      prevChats.map((chat) => ({
        ...chat,
        messages: chat.messages.map((msg) =>
          msg.id === updatedMessage.id ? updatedMessage : msg
        ),
      }))
    );
  };

  const deleteMessage = async (messageId) => {
    try {
      await axios.delete(`http://localhost:3001/api/messages/${messageId}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      updateChatWithDeletedMessage(messageId);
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
      updateChatWithUpdatedMessage(updatedMessage);
      setEditingMessageId(null);
      setEditingText('');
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

  const startEditingMessage = (message) => {
    setEditingMessageId(message.id);
    setEditingText(message.content);
  };

  const handleEditingTextChange = (e) => {
    setEditingText(e.target.value);
  };

  const handleUpdateMessage = () => {
    if (editingText.trim()) {
      updateMessage(editingMessageId, editingText);
    }
  };

  return (
    <div className="flex h-screen">
      <div className="w-1/3 bg-gray-200 p-4 overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">Chats</h2>
        {chats.map((chat, index) => (
          <div
            key={chat.id || index}
            className={classNames('p-4 mb-4 cursor-pointer', {
              'bg-gray-300': selectedChat && selectedChat.id === chat.id,
              'bg-gray-100': !selectedChat || selectedChat.id !== chat.id,
            })}
            onClick={() => handleSelectChat(chat)}
          >
            <h3 className="text-lg font-semibold">{chat.receiver?.username || 'Unknown'}</h3>
            <p className="text-sm">{renderLatestMessage(chat)}</p>
            <p className="text-xs text-gray-500">
              {chat.messages && chat.messages.length > 0
                ? format(new Date(chat.messages[chat.messages.length - 1].createdAt), 'PPpp')
                : ''}
            </p>
            {chat.unread_count > 0 && (
              <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs absolute top-0 right-0">
                {chat.unread_count}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="w-2/3 bg-white p-4 flex flex-col h-full">
        {selectedChat ? (
          <>
            <div className="flex-grow overflow-y-auto">
              {selectedChat.messages &&
                selectedChat.messages.map((message, index) => (
                  <div
                    key={message.id || index}
                    className={classNames('p-2 my-2 rounded-md break-words', {
                      'bg-blue-100 self-end': message.sender_id === user.id,
                      'bg-gray-100 self-start': message.sender_id !== user.id,
                    })}
                  >
                    {editingMessageId === message.id ? (
                      <>
                        <input
                          type="text"
                          value={editingText}
                          onChange={handleEditingTextChange}
                          className="p-1 border rounded"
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
                      <>
                        <p className="text-sm">{message.content}</p>
                        <p className="text-xs text-gray-500">
                          {message.createdAt ? format(new Date(message.createdAt), 'PPpp') : ''}
                        </p>
                        {message.sender_id === user.id && (
                          <div className="flex space-x-2">
                            <button
                              onClick={() => deleteMessage(message.id)}
                              className="text-red-500 text-xs"
                            >
                              Delete
                            </button>
                            <button
                              onClick={() => startEditingMessage(message)}
                              className="text-blue-500 text-xs"
                            >
                              Edit
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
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
                className="ml-2 bg-blue-500 text-white px-4 py-2 rounded"
              >
                Send
              </button>
            </form>
          </>
        ) : (
          <p className="text-gray-500">Select a chat to start messaging</p>
        )}
      </div>
    </div>
  );
};

export default Chat;
