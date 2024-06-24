// frontend/src/App.jsx
import React from "react";
import "./App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Report from "./components/Report";

function App() {
  return (
    <div>
      <Header />
      <Router>
        <Routes>
          <Route path="/report" element={<Report />} />
          {/* Add other routes here */}
        </Routes>
      </Router>
    </div>
  );
}

export default App;
