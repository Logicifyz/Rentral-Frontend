import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [expandedUserId, setExpandedUserId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); 
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [showConfirmPanel, setShowConfirmPanel] = useState(false); 

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    axios.get('http://localhost:3001/api/users')
      .then(response => {
        console.log('Response:', response.data);
        if (Array.isArray(response.data)) {
          setUsers(response.data);
        } else {
          console.error('Unexpected data format:', response.data);
          setUsers([]);
        }
      })
      .catch(error => {
        console.error('Error fetching users:', error);
        setError('Failed to fetch users');
      });
  };

  const handleRowClick = (userID) => {
    setExpandedUserId(expandedUserId === userID ? null : userID);
  };

  const handleDeleteClick = (userID) => {
    setSelectedUserId(userID);
    setConfirmAction('delete');
    setShowConfirmPanel(true);
  };

  const handleBanClick = (userID) => {
    setSelectedUserId(userID);
    setConfirmAction('ban');
    setShowConfirmPanel(true);
  };

  const handleReactivateClick = (userID) => {
    setSelectedUserId(userID);
    setConfirmAction('reactivate');
    setShowConfirmPanel(true);
  };

  const handleConfirm = () => {
    switch (confirmAction) {
      case 'delete':
        axios.delete(`http://localhost:3001/api/users/${selectedUserId}`)
          .then(response => {
            console.log('Delete response:', response.data);
            fetchUsers(); // Refresh the user list
            setShowConfirmPanel(false);
          })
          .catch(error => {
            console.error('Error deleting user:', error);
            setError('Failed to delete user');
          });
        break;
      case 'ban':
        axios.put('http://localhost:3001/api/ban', { userID: selectedUserId })
          .then(response => {
            console.log('Ban response:', response.data);
            fetchUsers(); // Refresh the user list
            setShowConfirmPanel(false);
          })
          .catch(error => {
            console.error('Error banning user:', error);
            setError('Failed to ban user');
          });
        break;
      case 'reactivate':
        axios.put('http://localhost:3001/api/reactivate', { userID: selectedUserId })
          .then(response => {
            console.log('Reactivate response:', response.data);
            fetchUsers(); // Refresh the user list
            setShowConfirmPanel(false);
          })
          .catch(error => {
            console.error('Error reactivating user:', error);
            setError('Failed to reactivate user');
          });
        break;
      default:
        break;
    }
  };

  const handleCancel = () => {
    setShowConfirmPanel(false);
    setConfirmAction(null);
    setSelectedUserId(null);
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">User List</h1>
      {error && <p className="text-red-500">{error}</p>}
      {users.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b border-gray-200 text-left">UserID</th>
                <th className="py-2 px-4 border-b border-gray-200 text-left">Username</th>
                <th className="py-2 px-4 border-b border-gray-200 text-left">Email</th>
                <th className="py-2 px-4 border-b border-gray-200 text-left">Role</th>
                <th className="py-2 px-4 border-b border-gray-200 text-left">Community</th>
                <th className="py-2 px-4 border-b border-gray-200 text-left">Activation</th>
                <th className="py-2 px-4 border-b border-gray-200 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <React.Fragment key={user.userID}>
                  <tr
                    onClick={() => handleRowClick(user.userID)}
                    className={`cursor-pointer ${expandedUserId === user.userID ? 'bg-gray-100' : ''}`}
                  >
                    <td className="py-2 px-4 border-b border-gray-200">{user.userID}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{user.username}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{user.email}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{user.role}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{user.community}</td>
                    <td className={`py-2 px-4 border-b border-gray-200 ${user.activation ? 'text-green-500' : 'text-red-500'}`}>
                      {user.activation ? 'Active' : 'Inactive'}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">
                      {user.activation ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBanClick(user.userID);
                          }}
                          className="text-yellow-500 hover:text-yellow-700 mr-4"
                        >
                          Ban
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReactivateClick(user.userID);
                          }}
                          className="text-green-500 hover:text-green-700 mr-4"
                        >
                          Reactivate
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClick(user.userID);
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        Delete Account
                      </button>
                    </td>
                  </tr>
                  {expandedUserId === user.userID && (
                    <tr>
                      <td colSpan="7" className="py-4 px-4 border-b border-gray-200">
                        <div className="p-4 bg-gray-100">
                          <p><strong>First Name:</strong> {user.firstName}</p>
                          <p><strong>Last Name:</strong> {user.lastName}</p>
                          <p><strong>Email:</strong> {user.email}</p>
                          <p><strong>Phone Number:</strong> {user.phoneNumber}</p>
                          <p><strong>Birthdate:</strong> {user.birthdate}</p>
                          <p><strong>Gender:</strong> {user.gender}</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No users found</p>
      )}

      {showConfirmPanel && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">
              {confirmAction === 'delete' ? 'Confirm Deletion' : 
               confirmAction === 'reactivate' ? 'Confirm Reactivation' : 
               'Confirm Ban'}
            </h3>
            <p>
              {confirmAction === 'delete'
                ? 'Are you sure you want to delete this user?'
                : confirmAction === 'reactivate'
                  ? 'Are you sure you want to reactivate this user?'
                  : 'Are you sure you want to ban this user?'}
            </p>
            <div className="flex justify-end space-x-4 mt-4">
              <button
                onClick={handleConfirm}
                className={`py-2 px-4 rounded ${confirmAction === 'delete' ? 'bg-red-500 text-white hover:bg-red-600' : 
                  confirmAction === 'reactivate' ? 'bg-green-500 text-white hover:bg-green-600' : 
                  'bg-yellow-500 text-white hover:bg-yellow-600'}`}
              >
                Confirm
              </button>
              <button
                onClick={handleCancel}
                className="bg-gray-300 text-gray-800 py-2 px-4 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
