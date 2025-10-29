// client/src/Signup.js

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext'; // 1. Import the hook

const API_URL = 'http://localhost:5001';

function Signup() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const { login } = useAuth(); // 2. Get the 'login' function from context
  const navigate = useNavigate(); // 3. Get the 'navigate' function to redirect

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Clear old errors

    try {
      // 4. Call the backend API
      const response = await axios.post(`${API_URL}/api/users/signup`, {
        username,
        password,
      });

      // 5. Use the 'login' function from context to save the data
      login(response.data.username, response.data.token);

      // 6. Redirect to the homepage
      navigate('/');

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sign up');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Sign Up</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div>
        <label>Username:</label>
        <input 
          type="text" 
          value={username}
          onChange={(e) => setUsername(e.target.value)} 
        />
      </div>
      <div>
        <label>Password:</label>
        <input 
          type="password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)} 
        />
      </div>
      <button type="submit">Sign Up</button>
    </form>
  );
}

export default Signup;