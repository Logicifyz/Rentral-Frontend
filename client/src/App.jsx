import React from "react";
import "./App.css";
import Header from "./components/Header.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Chat from "./pages/Chat.jsx"

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import './index.css';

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
          {/* Add more routes that need Header here */}
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </main>
    </>
  );
}




export default App;
