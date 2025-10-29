// client/src/App.js

import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import Calendar from './Calendar';
import Login from './Login';
import Signup from './Signup';
import './App.css';
import { useAuth } from './context/AuthContext'; // 1. Import useAuth

// 2. Create a component to protect your calendar route
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    // If not logged in, redirect to the login page
    return <Navigate to="/login" />;
  }
  return children;
}

function App() {
  // 3. Get auth state and the logout function
  const { isAuthenticated, logout } = useAuth();

  return (
    <BrowserRouter>
      <div className="App">
        <header>
          <h1>Roommate Shared Calendar</h1>
          <nav>
            {/* 4. Conditionally show links */}
            {isAuthenticated ? (
              <>
                <Link to="/">My Calendar</Link> | 
                <button onClick={logout}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link> | 
                <Link to="/signup">Sign Up</Link>
              </>
            )}
          </nav>
        </header>
        <main>
          <Routes>
            {/* 5. Protect the calendar route */}
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Calendar />
                </ProtectedRoute>
              } 
            />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;