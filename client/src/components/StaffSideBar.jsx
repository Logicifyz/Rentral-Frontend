import React, { useState } from "react";

const Sidebar = ({ setView }) => {
  const [activeButton, setActiveButton] = useState("listings");

  const handleButtonClick = (view) => {
    setActiveButton(view);
    setView(view);
  };

  return (
    <div className="bg-gray-100 h-screen w-64 fixed left-0 top-0 overflow-y-auto">
      <div className="bg-white h-16 border-b border-gray-200 flex items-center px-4">
        <img src="Rentral.png" className="h-8 w-auto" alt="Rentral Logo" />
      </div>
      <div className="px-4 py-5">
        <div>
          <a
            onClick={() => handleButtonClick("listings")}
            className={`text-sm font-medium pb-2 ${
              activeButton === "listings"
                ? "text-green-700 border-b-2 border-green-700"
                : "text-gray-700 hover:text-gray-900"
            }`}
            style={activeButton === "listings" ? { color: "#275B3A" } : {}}
          >
            <span className="justify-center items-center flex cursor-pointer">
              <svg
                className="w-5 h-5 mr-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 7h18M3 12h18M3 17h18"
                />
              </svg>
            </span>
            <span className='cursor-pointer'>Listings</span>
          </a>
          <a
            onClick={() => handleButtonClick("gallery")}
            className={`text-sm font-medium pb-2 ${
              activeButton === "gallery"
                ? "text-green-700 border-b-2 border-green-700"
                : "text-gray-700 hover:text-gray-900"
            }`}
            style={activeButton === "gallery" ? { color: "#275B3A" } : {}}
          >
            <span className="justify-center items-center flex cursor-pointer">
              <svg
                className="w-5 h-5 mr-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </span>
            <span className="cursor-pointer">DashBoard</span>
          </a>
          <a
            onClick={() => handleButtonClick("reportmanagement")}
            className={`text-sm font-medium pb-2 ${
              activeButton === "reportmanagement"
                ? "text-green-700 border-b-2 border-green-700"
                : "text-gray-700 hover:text-gray-900"
            }`}
            style={activeButton === "reportmanagement" ? { color: "#275B3A" } : {}}
          >
            <span className="justify-center items-center flex cursor-pointer">
              <svg
                className="flex-shrink-0 w-5 h-5 mr-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </span>
            <span className="cursor-pointer">Reports</span>
          </a>
          <a
            onClick={() => handleButtonClick("ordermanagement")}
            className={`text-sm font-medium pb-2 ${
              activeButton === "ordermanagement"
                ? "text-green-700 border-b-2 border-green-700"
                : "text-gray-700 hover:text-gray-900"
            }`}
            style={
              activeButton === "ordermanagement" ? { color: "#275B3A" } : {}
            }
          >
            <span className="justify-center items-center flex cursor-pointer">
              <svg
                className="flex-shrink-0 w-5 h-5 mr-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </span>
            <span className="cursor-pointer">Orders</span>
          </a>
          <a
            onClick={() => handleButtonClick("userlist")}
            className={`text-sm font-medium pb-2 ${
              activeButton === "userlist"
                ? "text-green-700 border-b-2 border-green-700"
                : "text-gray-700 hover:text-gray-900"
            }`}
            style={activeButton === "userlist" ? { color: "#275B3A" } : {}}
          >
            <span className="justify-center items-center flex cursor-pointer">
              <svg
                className="w-5 h-5 mr-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 14c-3.3137 0-6-2.6863-6-6s2.6863-6 6-6 6 2.6863 6 6-2.6863 6-6 6zm0 2c-4.4183 0-8 3.5817-8 8s3.5817 8 8 8 8-3.5817 8-8-3.5817-8-8-8z"
                />
              </svg>
            </span>
            <span className='cursor-pointer'>Users</span>
          </a>
        </div>
        <div className="mt-8">
          <a
            href="/"
            className="font-medium text-sm text-gray-900 px-4 py-2.5 flex items-center rounded-lg transition-all duration-200 hover:bg-gray-200 group cursor-pointer"
          >
            <svg
              className="w-5 h-5 mr-4"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 18.9282C9.21615 19.6303 10.5957 20 12 20C13.4043 20 14.7838 19.6303 16 18.9282C17.2162 18.2261 18.2261 17.2162 18.9282 16C19.6303 14.7838 20 13.4043 20 12C20 10.5957 19.6303 9.21615 18.9282 8C18.2261 6.78385 17.2162 5.77394 16 5.0718C14.7838 4.36965 13.4043 4 12 4C10.5957 4 9.21615 4.36965 8 5.0718M12 12H21M3 12H12M12 12L9 15M12 12L9 9"
              />
            </svg>
            Logout
          </a>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
