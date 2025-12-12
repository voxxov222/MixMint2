import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThirdwebProvider } from 'thirdweb/react';
import Header from './components/layout/Header';
import HomePage from './pages/HomePage';
import GeneratePage from './pages/GeneratePage';
import GalleryPage from './pages/GalleryPage';
import { Toaster } from './components/ui/toaster';

function App() {
  return (
    <ThirdwebProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/10">
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/generate" element={<GeneratePage />} />
            <Route path="/gallery" element={<GalleryPage />} />
          </Routes>
          <Toaster />
        </div>
      </Router>
    </ThirdwebProvider>
  );
}

export default App;
