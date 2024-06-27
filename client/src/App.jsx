import React from "react";
import "./App.css";
import Header from "./components/Header.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import './index.css';
import ProfileView from './pages/ProfileView.jsx';

function App() {
  return (
    <Router>
      <Routes>
        {/* Routes with Header */}
        <Route path="*" element={<WithHeader />}>
          {/* Add more routes here */}
        </Route>
        {/* Routes without Header */}
        <Route path="/register" element={<Register />} />
        <Route path = "/login" element = {<Login />} />
      </Routes>
    </Router>
  );
}

function WithHeader() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/profile" element={<ProfileView />} />
        </Routes>
      </main>
    </>
  );
}




export default App;
