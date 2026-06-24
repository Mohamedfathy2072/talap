export const getStoredToken = () => {
    const token = localStorage.getItem("token");

    if (!token || token === "undefined" || token === "null") {
        return null;
    }

    return token;
};

export const setStoredToken = (token) => {
    if (!token) {
        return;
    }

    localStorage.setItem("token", token);
};

export const clearStoredAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("fcmToken");
};

export const getStoredOriginalToken = () => {
    const token = localStorage.getItem("originalToken");
    if (!token || token === "undefined" || token === "null") {
        return null;
    }
    return token;
};

export const setStoredOriginalToken = (token) => {
    if (!token) return;
    localStorage.setItem("originalToken", token);
};

export const clearStoredOriginalToken = () => {
    localStorage.removeItem("originalToken");
};
