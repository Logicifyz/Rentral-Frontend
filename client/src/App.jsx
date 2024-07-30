import React from "react";
import "./App.css";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Staffonly from "./pages/Staffonly"; // Adjust filename as needed
import ProfileView from './pages/ProfileView';
import useUserStore from './components/userStore'; // Adjust import as per your project structure
import PasswordResetForm from "./components/PasswordResetForm";
import Header from "./components/Header";
import Report from "./components/Report";
import ReportManagement from './components/ReportManagement';
import Home from './components/Home'; // Import a default Home component
import NotFound from "./components/NotFound";
import Footer from "./components/Footer";
import Sidebar from "./components/StaffSideBar";
import ItemList from './components/ItemList';
import ManageItems from './components/ManageItems';
import ItemDetails from './components/ItemDetail';

function App() {
  const user = useUserStore(state => state.user); // Fetch user state from the store

  // Function to check if the user is staff
  const isStaff = () => {
    return user !== null && user.role === 'staff';
  };

  return (
    <Router>
      <Header />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/resetpassword/:resetToken" element={<PasswordResetForm />} />
        <Route path="/report" element={<Report />} />
        <Route path="/gallery" element={<ItemList />} />
        <Route path="/items/:listing_id" element={<ItemDetails />} />
        <Route path="/manage" element={<ManageItems />} />
        <Route path="/report-management" element={<ReportManagement />} />
        


        {/* Protected Routes */}
        {/* {user && user.role !== null ? (
          <>
            <Route path="/staffonly" element={isStaff() ? <Staffonly /> : <Navigate to="/" />} />
            <Route path="/report-management" element={isStaff() ? <ReportManagement /> : <Navigate to="/" />} />
            <Route path="/manage" element={isStaff() ? <ManageItems /> : <Navigate to="/" />} />
          </>
        ) : (
          <Route path="*" element={<Navigate to="/" />} />
        )} */}

        {/* Routes with Header */}
        {/* <Route path="*" element={<WithHeader />} /> */}
        <Route path="*" element={<NotFound />} /> {/* Catch all unmatched routes */}
      </Routes>
      <Footer />
    </Router>
  );
}

function WithHeader() {
  return (
    <>
      <main>
        <Routes>
          <Route path="/profile" element={<ProfileView />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
