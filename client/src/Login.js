// client/src/Login.js

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

const API_URL = 'http://localhost:5001';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // 1. Call the backend API
      const response = await axios.post(`${API_URL}/api/users/login`, {
        username,
        password,
      });

      // 2. Use the 'login' function from context
      login(response.data.username, response.data.token);

      // 3. Redirect to the homepage
      navigate('/');

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log in');
    }
  };

  return (
    <Container style={{ maxWidth: '500px' }}>
          <Form onSubmit={handleSubmit}>
            <h2 className="my-3">Login</h2>
            <Form.Group className="mb-3" controlId="formBasicUsername">
              <Form.Label>Username</Form.Label>
              <Form.Control 
                type="text" 
                placeholder="Enter username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)} 
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formBasicPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control 
                type="password" 
                placeholder="Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)} 
              />
            </Form.Group>
            
            <Button variant="primary" type="submit">
              Login
            </Button>
          </Form>
        </Container>
  );
}

export default Login;