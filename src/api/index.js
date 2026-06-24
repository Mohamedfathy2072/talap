import axios from "axios";
import { getStoredToken } from "utils/auth";

const baseURL = process.env.REACT_APP_API_URL;

export const api = axios.create({
    baseURL,
});

api.interceptors.request.use(
    async (config) => {
        const token = getStoredToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    async (error) => {
        return Promise.reject(error);
    },
);

// Promote backend error messages onto err.message so every hook/component
// that does `setError(err.message)` gets the real message — "vendor not
// found", "حد أدنى صورة واحدة", etc. — instead of axios's generic
// "Request failed with status code 404".
//
// We keep the original axios message available on `err.axiosMessage` in case
// anything ever wants the raw status string. err.response stays untouched.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const backendMessage =
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            (typeof error?.response?.data === "string" ? error.response.data : null);

        if (backendMessage) {
            error.axiosMessage = error.message;
            error.message = backendMessage;
        }
        return Promise.reject(error);
    },
);
