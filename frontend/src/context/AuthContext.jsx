import { createContext, useContext, useState } from 'react';

const SESSION_STORAGE_KEY = 'swiftparcel_auth_session';
const AuthContext = createContext(null);

function sanitizeCustomer(customerData) {
  if (!customerData || typeof customerData !== 'object') {
    return null;
  }
  // Never store password in state or localStorage
  const { password: _removed, ...safeCustomer } = customerData;
  return safeCustomer;
}

function readStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return { customer: null, token: null, role: null };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.token !== 'string' || !parsed.token) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return { customer: null, token: null, role: null };
    }
    return {
      customer: sanitizeCustomer(parsed.customer),
      token: parsed.token,
      role: parsed.role || parsed.customer?.role || 'customer',
    };
  } catch {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => readStoredSession());

  function login({ customer, token, role }) {
    if (!token) {
      throw new Error('Authentication token is required to start a session.');
    }

    const safeCustomer = sanitizeCustomer(customer);
    const resolvedRole = role || safeCustomer?.role || 'customer';
    const nextSession = {
      customer: safeCustomer,
      token,
      role: resolvedRole,
    };

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    setAuthState(nextSession);
  }

  function logout() {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setAuthState({
      customer: null,
      token: null,
      role: null,
    });
  }

  const value = {
    customer: authState.customer,
    token: authState.token,
    role: authState.role,
    isAuthenticated: Boolean(authState.token),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
