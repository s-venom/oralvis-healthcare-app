import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../styles/global.css';
import '../styles/Login.css';

const Login = ({ setRole }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    console.log('API URL:', import.meta.env.VITE_API_URL);
    console.log('Payload:', { email, password });
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/login`, { email, password });
      console.log('Response:', res.data);
      localStorage.setItem('token', res.data.token);
      setRole(res.data.role);
      navigate(res.data.role === 'Technician' ? '/technician' : '/dentist');
    } catch (err) {
      console.error('Login error:', err.response?.data, err.message);
      alert(`Login failed: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleTestLogin = (role) => {
    const credentials = {
      Technician: { email: 'tech@example.com', password: 'password123' },
      Dentist: { email: 'dentist@example.com', password: 'password123' }
    };
    setEmail(credentials[role].email);
    setPassword(credentials[role].password);
    console.log(`Filled form with ${role} credentials:`, credentials[role]);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Login to OralVis</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
          />
          <button type="submit">Login</button>
        </form>
        <div className="test-login-buttons">
          <button
            className="test-btn technician-btn"
            onClick={() => handleTestLogin('Technician')}
          >
            Fill as Test Technician
          </button>
          <button
            className="test-btn dentist-btn"
            onClick={() => handleTestLogin('Dentist')}
          >
            Fill as Test Dentist
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;