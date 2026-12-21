import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore login after page refresh
    useEffect(() => {

        const loadUser = async () => {

            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get("/users/profile");

                setUser(response.data);

            } catch (error) {

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                }

                setUser(null);

            } finally {
                setLoading(false);
            }
        };

        loadUser();

    }, []);

    // Login
    const login = async (email, password) => {

        const response = await api.post("/auth/login", {
            email,
            password
        });

        localStorage.setItem("token", response.data.token);

        setUser(response.data.user);

        return response.data;
    };

    // Register
    const register = async (name, email, password) => {

        const response = await api.post("/auth/register", {
            name,
            email,
            password
        });

        localStorage.setItem("token", response.data.token);

        setUser(response.data.user);

        return response.data;
    };

    // Logout
    const logout = () => {

        localStorage.removeItem("token");

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}