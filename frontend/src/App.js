import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import DeepfakeVoice from './pages/DeepfakeVoice';
import DocumentAuth from './pages/DocumentAuth';
import FingerAuth from './pages/FingerAuth';
import FaceIdentity from './pages/FaceIdentity';
import SignatureForgery from './pages/SignatureForgery';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#10101e',
            color: '#f1f5f9',
            border: '1px solid rgba(99,102,241,0.3)',
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '13px',
          },
        }}
      />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/deepfake-voice" element={<DeepfakeVoice />} />
        <Route path="/document-auth" element={<DocumentAuth />} />
        <Route path="/finger-auth" element={<FingerAuth />} />
        <Route path="/face-identity" element={<FaceIdentity />} />
        <Route path="/signature-forgery" element={<SignatureForgery />} />
      </Routes>
    </Router>
  );
}

export default App;
