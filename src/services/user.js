import { api } from "api";
import {
    getAllUsers,
    deleteUser,
    updateUser,
    addAdmin,
    addDeliveryUser,
    toggleBlockUser as toggleBlockUserUrl,
    adminChangeUserPassword as adminChangeUserPasswordUrl,
} from "api/apiURLs";

export const getUsers = async (params) => {
    const response = await api.get(getAllUsers, { params });
    return response.data;
};

export const getUsersDropdown = async (params = {}) => {
    const response = await api.get("user/dropdown", { params });
    return response.data;
};

export const createAdmin = async (data) => {
    const response = await api.post(addAdmin, data);
    return response.data;
};

export const createDelivery = async (data) => {
    const response = await api.post(addDeliveryUser, data);
    return response.data;
};

export const editUser = async (data) => {
    const response = await api.patch(updateUser, data);
    return response.data;
};

export const updateDeliveryShippingPercentage = async (userId, shippingPercentage) => {
    const response = await api.patch(`delivery/${userId}/shipping-percentage`, {
        shipping_percentage: shippingPercentage,
    });

    return response.data;
};

export const addAreasService = async (data) => {
    const response = await api.post("delivery/add-areas", data);
    return response.data;
};
export const removeUser = async (id) => {
    const response = await api.delete(`${deleteUser}/${id}`);
    return response.data;
};

/** Toggle isBlocked status for a user by ID. */
export const toggleBlockUserService = async (id) => {
    const response = await api.patch(`${toggleBlockUserUrl}/${id}`);
    return response.data;
};

/** Admin sets a new password for the given user (no old-password check). */
export const adminChangeUserPasswordService = async (id, password, confirm_password) => {
    const response = await api.patch(`${adminChangeUserPasswordUrl}/${id}`, {
        password,
        confirm_password,
    });
    return response.data;
};

/**
 * Re-verify the caller's own password without rotating their token.
 * Used by the admin Statements pages to gate access — see
 * components/Statements/ElevationGate.
 *
 * Resolves on 200, throws on 401 / network error.
 */
export const verifyAdminPassword = async (password) => {
    const response = await api.post("admin/verify-password", { password });
    return response.data;
};
