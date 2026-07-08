import { createContext, useContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import api from "../api/axiosInstance";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const token = localStorage.getItem("token");

        if (token) {

            try {

                const decoded = jwtDecode(token);

                if (decoded.exp * 1000 > Date.now()) {

                    setUser({
                        ...decoded,
                        id: decoded.sub
                    });

                } else {

                    localStorage.removeItem("token");

                }

            } catch {

                localStorage.removeItem("token");

            }

        }

        setLoading(false);

    }, []);

    const login = async (email, password) => {

        const response = await api.post("/auth/login", {

            email,
            password

        });

        const token = response.data.token;

        localStorage.setItem("token", token);

        const decoded = jwtDecode(token);

        const userData = {

            ...decoded,
            id: decoded.sub

        };

        setUser(userData);

        return userData;

    };

    const logout = () => {

        localStorage.removeItem("token");

        setUser(null);

    };

    return (

        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                loading
            }}
        >

            {children}

        </AuthContext.Provider>

    );

};

export const useAuth = () => useContext(AuthContext);