import { useCallback, useState } from "react";
import { api } from "api";
import { adminLogin, getProfile } from "api/apiURLs";
import { useDispatch } from "react-redux";
import { authSliceActions } from "store/authSlice";
import { useNavigate } from "react-router-dom";
import { getStoredToken } from "utils/auth";

const useLogin = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const login = useCallback(
        async (credentials) => {
            setLoading(true);
            setError(null);

            try {
                const response = await api.post(adminLogin, credentials, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                });

                setUser(response.data.user); // Assuming the API returns the user data

                dispatch(authSliceActions.login(response.data.user));

                navigate("/");

                return response.data; // You can return any response data if needed
            } catch (err) {
                setError(err.response?.data?.message || "An error occurred"); // Extract API error message
                throw err; // Optionally re-throw the error for further handling
            } finally {
                setLoading(false);
            }
        },
        [dispatch, navigate],
    );

    const getProfileBytoken = useCallback(async () => {
        const token = getStoredToken();

        if (!token) {
            dispatch(authSliceActions.logout());
            return null;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await api.get(getProfile);

            setUser(response.data); // Assuming the API returns the user data

            dispatch(authSliceActions.login(response.data));

            return response.data; // You can return any response data if needed
        } catch (err) {
            setError(err.response?.message || "An error occurred"); // Extract API error messag
            dispatch(authSliceActions.logout());
            return null;
        } finally {
            setLoading(false);
        }
    }, [dispatch]);

    const logout = useCallback(() => {
        setUser(null); // Clear user data
        dispatch(authSliceActions.logout());
    }, [dispatch]);

    return { user, loading, error, login, logout, getProfileBytoken };
};

export default useLogin;
