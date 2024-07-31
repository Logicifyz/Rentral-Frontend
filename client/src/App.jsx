import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ProfileViewReviews from './components/ProfileViewReviews';
import ProfileHeader from './components/ProfileHeader';
import CreateReviewPage from './components/CreateReviewPage';
import EditReviewPage from './components/EditReviewPage';
import Header from './components/Header';
import Footer from './components/Footer';

function App() {
  const [view, setView] = useState('listings');

  // You'll need to replace these with actual image URLs or import them
  const profilePicture = '/path/to/profile-picture.jpg';
  const bannerImage = '/path/to/banner-image.jpg';

  return (
    <Router>
      <div className="container mx-auto px-4 py-8">
        <Header />
        <ProfileHeader 
          profilePicture={profilePicture}
          bannerImage={bannerImage}
          setView={setView}
        />
        <Routes>
          <Route path="/" element={<ProfileViewReviews />} />
          <Route path="/create" element={<CreateReviewPage />} />
          <Route path="/edit/:id" element={<EditReviewPage />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
}

export default App;