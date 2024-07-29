
import React from "react";
import "./App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Report from "./components/Report";
import ReportManagement from './components/ReportManagement';
import Home from './components/Home'; // Import a default Home component
import NotFound from "./components/NotFound";
import Footer from "./components/Footer"
import Sidebar from "./components/StaffSideBar";
import ItemList from './components/ItemList';
import ManageItems from './components/ManageItems';
import ItemDetails from './components/ItemDetail';

function App() {
  return (
    <div>
      <Header />
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/report" element={<Report />} />
          <Route path="/report-management" element={<ReportManagement />} />
          <Route path="/gallery" element={<ItemList />} />
          <Route path="/manage" element={<ManageItems />} />
          <Route path="/items/:listing_id" element={<ItemDetails />} />
          <Route path="*" element={<NotFound />} /> {/* This route will catch all unmatched routes */}
        </Routes>
      </Router>
      <Footer/>
      {/* <Route path="/staff" element={<Sidebar />} /> */}
    
    </div>
  );
}

export default App;
