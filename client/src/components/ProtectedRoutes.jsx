import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useUserStore from './userStore'; // Adjust import based on actual file structure
import isTokenExpired from './IsTokenExpired'; // Import isTokenExpired function

const ProtectedRoute = ({ children }) => {
    const user = useUserStore((state) => state.user); // Retrieve user from store
    const location = useLocation();
    const token = user?.token;
    console.log("token:", token);

    if (!token || isTokenExpired(token)) {
        console.log("token expired");
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute; 


