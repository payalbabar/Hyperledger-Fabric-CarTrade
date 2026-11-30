import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

// Pages
import Home from './pages/Home';
import Explorer from './pages/Explorer';
import VehicleDetails from './pages/VehicleDetails';
import HowItWorks from './pages/HowItWorks';
import Blockchain from './pages/Blockchain';
import PrivateDeals from './pages/PrivateDeals';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explorer />} />
          <Route path="/vehicles/:id" element={<VehicleDetails />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/blockchain" element={<Blockchain />} />
          <Route path="/private-deals" element={<PrivateDeals />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}

