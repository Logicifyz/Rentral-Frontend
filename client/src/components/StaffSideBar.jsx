import React, { useState } from 'react';

const Sidebar = ({ setView }) => {
  const [activeButton, setActiveButton] = useState("listings");

  const handleButtonClick = (view) => {
    setActiveButton(view);
    setView(view); // Prop function to update parent component's view state
  };

  return (
    <div className="bg-gray-100 h-screen w-64 fixed left-0 top-0 overflow-y-auto">
      <div className="bg-white h-16 border-b border-gray-200 flex items-center px-4">
        <img src="Rentral.png" className="h-8 w-auto" alt="Rentral Logo" />
        <div className="ml-auto flex items-center space-x-3">
          <img
            src="https://i.pinimg.com/originals/90/d1/ac/90d1ac48711f63c6a290238c8382632f.jpg"
            className="w-9 h-9 rounded-full bg-gray-300"
            alt="Staff Avatar"
          />
          <p className="font-semibold text-sm ">Hello, Staff!</p>
        </div>
      </div>
      <div className="px-4 py-5">
        <div>
          <a
            onClick={() => handleButtonClick("gallery")}
            className={`text-sm font-medium pb-2 ${
              activeButton === "gallery"
                ? "text-green-700 border-b-2 border-green-700"
                : "text-gray-700 hover:text-gray-900"
            }`}
            style={
              activeButton === "gallery" ? { color: "#275B3A" } : {}
            }
          >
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
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            Dashboard
          </a>
          {/* Other menu items */}
          <a
            onClick={() => handleButtonClick("reportmanagement")}
            className={`text-sm font-medium pb-2 ${
              activeButton === "reportmanagement"
                ? "text-green-700 border-b-2 border-green-700"
                : "text-gray-700 hover:text-gray-900"
            }`}
            style={
              activeButton === "reportmanagement" ? { color: "#275B3A" } : {}
            }
          >
            <span className="justify-center items-center flex">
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
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </span>
            <span>Reports</span>
          </a>
          {/* Other menu items */}
          <a
            href="#"
            className="font-medium text-sm items-center rounded-lg text-gray-900 px-4 py-2.5 flex transition-all duration-200 hover:bg-gray-200 group cursor-pointer"
          >
            <span className="justify-center items-center flex">
              <span className="justify-center items-center flex">
                <span className="justify-center items-center flex">
                  <span className="items-center justify-center flex">
                    <svg
                      className="mr-4"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="#4F4F4F"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M7.88124 15.7559C8.37391 16.1826
        9.02309 16.4909 9.72265 16.6928C10.4301 16.897 11.2142 17 12 17C12.7858 17 13.5699
        16.897 14.2774 16.6928C14.9769 16.4909 15.6261 16.1826 16.1188 15.7559"
                      stroke="#4F4F4F"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="9"
                      cy="10"
                      r="1.25"
                      fill="#4F4F4F"
                      stroke="#4F4F4F"
                      strokeWidth="0.5"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="15"
                      cy="10"
                      r="1.25"
                      fill="#4F4F4F"
                      stroke="#4F4F4F"
                      strokeWidth="0.5"
                      strokeLinecap="round"
                    />
                  </span>
                </span>
              </span>
            </span>
            <span>Orders</span>
          </a>
          <a
            href="#"
            className="font-medium text-sm items-center rounded-lg text-gray-900 px-4 py-2.5 flex transition-all duration-200 hover:bg-gray-200 group cursor-pointer"
          >
            <span className="justify-center items-center flex">
              <span className="justify-center items-center flex">
                <span className="justify-center items-center flex">
                  <span className="items-center justify-center flex">
                    <svg
                      className="flex-shrink-0 w-5 h-5 mr-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0
        0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </span>
                </span>
              </span>
            </span>
            <span>Reward</span>
          </a>
        </div>
        <div className="mt-8">
          <a
            href="/"
            // onClick={logout}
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
