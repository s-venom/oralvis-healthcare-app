import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import Login from './components/Login';
import TechnicianDashboard from './components/TechnicianDashboard';
import DentistDashboard from './components/DentistDashboard';

function App() {
  const [role, setRole] = useState(null);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login setRole={setRole} />} />
        <Route path="/technician" element={role === 'Technician' ? <TechnicianDashboard /> : <Navigate to="/" />} />
        <Route path="/dentist" element={role === 'Dentist' ? <DentistDashboard /> : <Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;