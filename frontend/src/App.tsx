import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { ComingSoonPage } from './pages/ComingSoonPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <ComingSoonPage
              title="Sign In — Coming Soon"
              description="Student, teacher, and administrator authentication is scheduled for the next development phase."
            />
          }
        />
        <Route
          path="/get-started"
          element={
            <ComingSoonPage
              title="Get Started — Coming Soon"
              description="Account onboarding and institution setup will be available once the core dashboards and ML prediction service are connected."
            />
          }
        />
        <Route path="*" element={<LandingPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
