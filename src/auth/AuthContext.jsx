import { createContext, useContext, useEffect, useState } from 'react';

// Create the authentication context
const AuthContext = createContext();

function getSavedUser() {
    const savedUser = localStorage.getItem('user');
    if (!savedUser) return null;

    try {
        return JSON.parse(savedUser);
    } catch {
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        return null;
    }
}

// Provide authentication information to the application
export function AuthProvider({ children }) {

    // Get the saved user from Local Storage
    const [user, setUser] = useState(getSavedUser);

    // Check whether someone is logged in
    const isAuthenticated = Boolean(user);
    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        function handleAuthExpired() {
            setUser(null);
        }

        window.addEventListener('dukamart:auth-expired', handleAuthExpired);
        return () => {
            window.removeEventListener('dukamart:auth-expired', handleAuthExpired);
        };
    }, []);

    // Save user information after login
    const login = (userData, accessToken, refreshToken) => {
        setUser(userData);

        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
    };

    // Remove user information after logout
    const logout = () => {
        setUser(null);

        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                isAdmin,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook for accessing authentication information
export function useAuth() {
    return useContext(AuthContext);
}
