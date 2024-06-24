import React from 'react';
import './App.css';
import Item from './components/Items'
function App() {
  return (
    <div className="App">
      <header className="Navbar">
        <nav>
          <ul>
            <Item />
          </ul>
        </nav>
      </header>
    </div>
  );
}

export default App;