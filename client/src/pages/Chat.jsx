import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import classNames from 'classnames';
import axios from 'axios';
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

  const fetchChats = async () => {
    if (!user.token) {
      console.error('No user token found');
      return;
    }

    try {
      const response = await axios.get('http://localhost:3001/api/messages', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setChats(response.data);
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  };

  const handleSelectChat = async (chat) => {
    setSelectedChat(chat);
    try {
      const response = await axios.get(`http://localhost:3001/api/messages/conversation/${chat.receiver.id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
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
      const response = await axios.post('http://localhost:3001/api/messages', {
        content: newMessage,
        receiver_id: receiverId,
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const newMessageObject = response.data.newMessage;
      setSelectedChat((prevChat) => ({
        ...prevChat,
        messages: [...(prevChat.messages || []), newMessageObject],
      }));
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const deleteMessage = async (messageId) => {
    try {
      await axios.delete(`http://localhost:3001/api/messages/${messageId}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setSelectedChat((prevChat) => ({
        ...prevChat,
        messages: prevChat.messages.filter((msg) => msg.id !== messageId),
      }));
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const updateMessage = async (messageId, newText) => {
    try {
      const response = await axios.put(`http://localhost:3001/api/messages/${messageId}`, { content: newText }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const updatedMessage = response.data.updatedMessage;
      setSelectedChat((prevChat) => ({
        ...prevChat,
        messages: prevChat.messages.map((msg) => (msg.id === updatedMessage.id ? updatedMessage : msg)),
      }));
      setEditingMessageId(null);
      setEditingText('');
    } catch (error) {
      console.error('Error updating message:', error);
    }
  };

  const renderLatestMessage = (chat) => {
    if (!chat.latest_message) {
      return '';
    }
    return `${chat.latest_message.sender.username}: ${chat.latest_message.content}`;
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
        {chats.map((chat) => (
          <div
            key={chat.id}
            className={classNames('p-4 mb-4 cursor-pointer', {
              'bg-gray-300': selectedChat && selectedChat.id === chat.id,
              'bg-gray-100': !selectedChat || selectedChat.id !== chat.id,
            })}
            onClick={() => handleSelectChat(chat)}
          >
            <h3 className="text-lg font-semibold">{chat.receiver.username}</h3>
            <p className="text-sm">{renderLatestMessage(chat)}</p>
            <p className="text-xs text-gray-500">
              {chat.latest_message && chat.latest_message.createdAt
                ? format(new Date(chat.latest_message.createdAt), 'PPpp')
                : ''}
            </p>
            {/* Example of unread messages count */}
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
              {selectedChat.messages && selectedChat.messages.map((message) => (
                <div
                  key={message.id}
                  className={classNames('p-2 my-2 rounded-md break-words', {
                    'bg-blue-100 self-end': message.sender.id === user.id,
                    'bg-gray-100 self-start': message.sender.id !== user.id,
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
                      <button onClick={handleUpdateMessage} className="ml-2 text-blue-500 text-xs">Save</button>
                      <button onClick={() => setEditingMessageId(null)} className="ml-2 text-red-500 text-xs">Cancel</button>
                    </>
                  ) : (
                    <>
                      <p className="text-sm">{message.content}</p>
                      <p className="text-xs text-gray-500">
                        {message.createdAt ? format(new Date(message.createdAt), 'PPpp') : ''}
                      </p>
                      {message.sender.id === user.id && (
                        <div className="flex space-x-2">
                          <button onClick={() => deleteMessage(message.id)} className="text-red-500 text-xs">Delete</button>
                          <button onClick={() => startEditingMessage(message)} className="text-blue-500 text-xs">Edit</button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 flex">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-grow p-2 border border-gray-300 rounded-l-md"
                placeholder="Type your message here"
              />
              <button
                onClick={sendMessage}
                className="bg-blue-500 text-white px-4 py-2 rounded-r-md"
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <p className="text-center text-gray-500">Select a chat to view messages</p>
        )}
      </div>
    </div>
  );
};

export default Chat;
