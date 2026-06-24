import { api } from "api";
import { getOrders, getOrderDetails, deleteOrder, edit } from "api/apiURLs";

export const createOrder = async (data) => {
    const response = await api.post(`api/order/createDeliveryOrder`, data);
    return response.data;
};

export const createWhatsOrder = async (data) => {
    const response = await api.post(`api/order/createWhatsappOrder`, data);
    return response.data;
};

export const getAllOrders = async (params) => {
    const response = await api.get(getOrders, { params });
    return response.data;
};

export const getOrder = async (id) => {
    const response = await api.get(`${getOrderDetails}${id}`);
    return response.data;
};

export const getVendorOrder = async (id, vendorId) => {
    const response = await api.get(`api/vendor-orders/${id}`, {
        params: { vendorId },
    });
    return response.data;
};

export const updateOrder = async (id, data) => {
    const response = await api.patch(`api/order/${id}`, data);
    return response.data;
};
export const softDeleteOrder = async (id, deleteFor) => {
    const response = await api.patch(`api/order/${id}/soft-delete`, { deleteFor });
    return response.data;
};
export const removeOrder = async (id) => {
    const response = await api.delete(`${deleteOrder}${id}`);
    return response.data;
};
export const removeOrders = async (params) => {
    const response = await api.delete(`api/delete-orders`, { params });
    return response.data;
};
export const notifyVendor = async (orderId) => {
    const response = await api.post(`api/order/${orderId}/notify-vendor`);
    return response.data;
};
