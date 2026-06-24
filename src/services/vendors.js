// api/restaurantsApi.js
import { api } from "api";
import {
    getAllRestaurants,
    addRestaurant,
    editRestaurant,
    deleteUser,
    addDeliveryCostForVendor,
} from "api/apiURLs";

export const getVendors = async (params = {}) => {
    const response = await api.get(getAllRestaurants, { params });
    return response.data;
};

export const getVendorsDropdown = async (params = {}) => {
    const response = await api.get("vendor/get-vendors-dropdown", { params });
    return response.data;
};

export const getVendorById = async (id) => {
    const response = await api.get(`vendor/get-vendor/${id}`);
    return response.data;
};

export const getVendorSchedule = async (id) => {
    const response = await api.get(`vendor/weekly-schedule/${id}`);
    return response.data;
};

export const createVendor = async (data) => {
    const response = await api.post(addRestaurant, data);
    return response.data;
};

export const createCosts = async (data) => {
    const response = await api.post(addDeliveryCostForVendor, data);
    return response.data;
};

export const copyCosts = async (data) => {
    const response = await api.post("api/copy-costs", data);
    return response.data;
};

export const editVendor = async (data) => {
    const response = await api.patch(editRestaurant, data);

    return response.data;
};

export const updateVendorOrderPercentage = async (userId, orderPercentage) => {
    const response = await api.patch(`vendor/${userId}/order-percentage`, {
        order_percentage: orderPercentage,
    });

    return response.data;
};

export const editSchudle = async (data) => {
    const response = await api.patch("vendor/weekly-schedule/bulk", data);

    return response.data;
};

export const editVendorSchudle = async (id, data) => {
    const response = await api.put("vendor/weekly-schedule/" + id, data);

    return response.data;
};

export const deleteVendor = async (id) => {
    const response = await api.delete(`${deleteUser}/${id}`);
    return response.data;
};
export const deleteAreaCost = async (id) => {
    const response = await api.delete(`api/costs/${id}`);
    return response.data;
};
