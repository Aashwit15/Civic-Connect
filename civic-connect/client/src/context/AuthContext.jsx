import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import API from '../api/axios';

// Context shares authentication data across the component tree without
// passing user/login/logout props through every intermediate component.
export const AuthContext = createContext(null);
AuthContext.displayName = 'AuthContext';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check the HTTP-only session cookie when the application first loads.
  const checkUserLoggedIn = useCallback(async () => {
    try {
      const response = await API.get('/auth/profile');
      setUser(response.data);
      return response.data;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkUserLoggedIn();
  }, [checkUserLoggedIn]);

  const login = useCallback(async (email, password) => {
    const response = await API.post('/auth/login', { email, password });
    setUser(response.data);
    return response.data;
  }, []);

  const register = useCallback(async (userData) => {
    const response = await API.post('/auth/register', userData);
    setUser(response.data);
    return response.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await API.post('/auth/logout');
    } finally {
      // Clear local authentication state even if the network request fails.
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    const response = await API.put('/auth/profile', profileData);
    setUser(response.data);
    return response.data;
  }, []);

  // useMemo keeps the provider value stable unless its contents change.
  const contextValue = useMemo(() => ({
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    refreshUser: checkUserLoggedIn,
  }), [user, loading, login, register, logout, updateProfile, checkUserLoggedIn]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};
