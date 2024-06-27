import React from 'react';
import './App.css';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import ItemList from './components/ItemList';
import ManageItems from './components/ManageItems';
import ItemDetails from './components/ItemDetail';

function App() {
  return (
    <div className="App">
      <header className="Navbar">
        <Router>
          <nav className="p-4 bg-gray-800 text-white">
            <ul className="flex space-x-4">
              <li>
                <Link to="/">Item List</Link>
              </li>
              <li>
                <Link to="/manage">Manage Items</Link>
              </li>
            </ul>
          </nav>

          <Routes>
            <Route exact path="/" element={<ItemList />} />
            <Route path="/manage" element={<ManageItems />} />
            <Route path="/items/:listing_id" element={<ItemDetails />} />
          </Routes>
        </Router>
      </header>
    </div>
  );
}

export default App;
