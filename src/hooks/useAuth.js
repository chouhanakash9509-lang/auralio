import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // For demo purposes, auto-login a demo user
  useEffect(() => {
    const demoUser = {
      uid: 'demo-user',
      email: 'demo@auralio.com',
      displayName: 'Demo User'
    };
    setUser(demoUser);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    // Simulate login
    setTimeout(() => {
      setUser({
        uid: 'user-' + Date.now(),
        email,
        displayName: email.split('@')[0]
      });
      setLoading(false);
    }, 1000);
  };

  const logout = async () => {
    setUser(null);
  };

  return {
    user,
    loading,
    login,
    logout
  };
};