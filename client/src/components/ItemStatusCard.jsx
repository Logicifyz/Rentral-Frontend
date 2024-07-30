import React from 'react';

const ItemStatusCard = ({ user, item }) => {
    return (
        <div className="max-w-sm mx-auto bg-white shadow-lg rounded-lg overflow-hidden">
            <img className="w-full h-48 object-cover" src={item.image} alt={item.name} />
            <div className="p-4">
                <div className="flex items-center">
                    <img className="w-10 h-10 rounded-full mr-4" src={user.profileImage} alt={`${user.name}'s avatar`} />
                    <div>
                        <p className="text-gray-900 leading-none">{user.name}</p>
                    </div>
                </div>
                <h2 className="mt-2 text-lg font-semibold text-gray-900">{item.name}</h2>
                <p className="text-gray-600">${item.price} / Day</p>
                <span className="inline-block mt-2 px-2 py-1 text-sm font-semibold text-green-700 bg-green-200 rounded-full">
                    {item.status}
                </span>
            </div>
            <div className="px-4 pb-4">
                <a href="#" className="text-blue-500 hover:underline">View details</a>
            </div>
        </div>
    );
};

export default ItemStatusCard;