import React, { createContext, useContext, useState } from 'react';
import { api, setApiAuthToken } from './api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = async (email, password, loginScope) => {
    setLoading(true);
    try {
      const res = await api.login(email, password, loginScope);
      if (res.success && res.user) {
        setUser(res.user);
        setToken(res.token || null);
        setApiAuthToken(res.token || null);
      }
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      return {
        success: false,
        requiresPasswordSetup: Boolean(err?.data?.requiresPasswordSetup),
        message: err.message || 'Sign in failed.'
      };
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const res = await api.register(payload);
      if (res.success && res.user) {
        setUser(res.user);
        setToken(res.token || null);
        setApiAuthToken(res.token || null);
      }
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      return { success: false, message: err.message || 'Registration failed.' };
    }
  };

  const claimControllerPassword = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.claimControllerPassword(email, password);
      if (res.success && res.user) {
        setUser(res.user);
        setToken(res.token || null);
        setApiAuthToken(res.token || null);
      }
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      return { success: false, message: err.message || 'Password setup failed.' };
    }
  };

  const applyAsController = async (payload) => {
    setLoading(true);
    try {
      const res = await api.applyAsController(payload);
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      return { success: false, message: err.message || 'Controller application failed.' };
    }
  };

  const loginAsDemo = async (roleKey) => {
    const emailMap = {
      administrator: 'admin@cityuniversity.edu',
      controller_events: 'controller.events@cityuniversity.edu',
      controller_cucc: 'controller.tech@cityuniversity.edu',
      user: 'student@cityuniversity.edu'
    };
    const email = emailMap[roleKey] || emailMap.administrator;
    return login(email);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setApiAuthToken(null);
  };

  return React.createElement(
    AuthContext.Provider,
    {
      value: {
        user,
        token,
        role: user?.role || 'guest',
        isAuthenticated: Boolean(user),
        isEventController:
          user?.role === 'controller' && user?.clubAffiliation !== 'computer_club',
        isEventManager:
          user?.role === 'controller' && user?.clubAffiliation !== 'computer_club',
        loading,
        login,
        register,
        claimControllerPassword,
        applyAsController,
        loginAsDemo,
        logout
      }
    },
    children
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
