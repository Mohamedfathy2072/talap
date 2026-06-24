import { createSlice } from "@reduxjs/toolkit";
import {
    clearStoredAuth,
    getStoredToken,
    setStoredToken,
    getStoredOriginalToken,
    setStoredOriginalToken,
    clearStoredOriginalToken,
} from "utils/auth";

const storedToken = getStoredToken();
const storedOriginalToken = getStoredOriginalToken();

//configre auth slice-------------------
const authSlice = createSlice({
    name: "auth",
    initialState: {
        userData: {},
        isAuthenticated: Boolean(storedToken),
        hasHydrated: !storedToken,
        isImpersonating: Boolean(storedOriginalToken),
        originalToken: storedOriginalToken,
    },
    reducers: {
        //set user date when logged in-----------
        login(state, action) {
            const data = action.payload;
            state.isAuthenticated = true;
            state.userData = data;
            state.hasHydrated = true;
            setStoredToken(data?.token);
        },
        logout(state) {
            state.isAuthenticated = false;
            state.userData = {};
            state.hasHydrated = true;
            state.isImpersonating = false;
            state.originalToken = null;
            clearStoredAuth();
            clearStoredOriginalToken();
        },
        markHydrated(state) {
            state.hasHydrated = true;
        },
        startImpersonation(state, action) {
            const { impersonatedUser, originalToken } = action.payload;
            state.originalToken = originalToken;
            state.isImpersonating = true;
            state.userData = impersonatedUser;
            setStoredOriginalToken(originalToken);
            setStoredToken(impersonatedUser.token);
        },
        stopImpersonation(state, action) {
            const originalUserData = action.payload;
            state.isImpersonating = false;
            state.originalToken = null;
            state.userData = originalUserData;
            setStoredToken(originalUserData.token);
            clearStoredOriginalToken();
        },
    },
});
export const authSliceActions = authSlice.actions;
export const selectIsImpersonating = (state) => state.auth.isImpersonating;
export const selectOriginalToken = (state) => state.auth.originalToken;

export const selectAuth = (state) => state.auth;

export default authSlice;
