// hooks/useOrder.js
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    createOrder,
    createWhatsOrder,
    getAllOrders,
    getOrder,
    removeOrder,
    removeOrders,
    softDeleteOrder as softDeleteOrderRequest,
    updateOrder,
} from "services/order";
import { setOrders, updateOrderInList } from "store/orderSlice";
import { useSearchParams } from "react-router-dom";

const useOrder = () => {
    const orders = useSelector((state) => state.order.orders);
    const page = useSelector((state) => state.order.page);
    const adminInfo = useSelector((state) => state.auth.userData);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const dispatch = useDispatch();

    const [params, setParams] = useState({});
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const newParams = {};
        newParams.page = page;
        newParams.size = 12;

        if (searchParams.get("vendor")) {
            newParams.vendorId = searchParams.get("vendor");
        }
        if (searchParams.get("delivery")) {
            newParams.deliveryId = searchParams.get("delivery");
        }
        if (searchParams.get("status")) {
            newParams.status = searchParams.get("status");
        }
        if (searchParams.get("startDate")) {
            newParams.startDate = searchParams.get("startDate");
        }
        if (searchParams.get("endDate")) {
            newParams.endDate = searchParams.get("endDate");
        }
        if (searchParams.get("search")) {
            newParams.search = searchParams.get("search");
        }
        const selectedCity = searchParams.get("city");
        const resolvedCityId = adminInfo?.super_admin ? selectedCity : adminInfo?.cityId;

        if (resolvedCityId) {
            newParams.cityId = resolvedCityId;
        }
        // Two independent filters — both can be active simultaneously.
        // See the matching block in components/Order/Order.js for the full
        // semantics. (a) deletedForVendor → `deleted_for_vendor` flag,
        // covers manual soft-deletes + statement archival. (b)
        // hasVendorStatement → `vendor_statement_id IS [NOT] NULL`, only
        // statement archival.
        const deletedFilter = searchParams.get("deletedForVendor");
        if (deletedFilter === "all") {
            // Show deleted too: don't filter
        } else if (deletedFilter === "true") {
            newParams.deletedForVendor = "true";
        } else {
            newParams.deletedForVendor = "false";
        }

        const statementFilter = searchParams.get("hasVendorStatement");
        if (statementFilter === "true" || statementFilter === "false") {
            newParams.hasVendorStatement = statementFilter;
        }

        setParams(newParams);
    }, [adminInfo?.cityId, adminInfo?.super_admin, page, searchParams]);

    // Fetch Order
    const fetchOrders = useCallback(
        async (params) => {
            setLoading(true);
            try {
                const data = await getAllOrders(params);

                dispatch(setOrders(data));
                return data;
            } catch (err) {
                setError(err.message || "Failed to fetch orders");
            } finally {
                setLoading(false);
            }
        },
        [dispatch],
    );

    const refetchOrders = useCallback(
        async (params) => {
            try {
                const data = await getAllOrders(params);

                dispatch(setOrders(data));
                return data;
            } catch (err) {
                setError(err.message || "Failed to fetch orders");
            } finally {
                // no cleanup needed
            }
        },
        [dispatch],
    );
    // Fetch Order
    const fetchOrderBYId = async (id) => {
        setLoading(true);
        try {
            const data = await getOrder(id);

            return data.order;
        } catch (err) {
            setError(err.message || "Failed to fetch products");
        } finally {
            setLoading(false);
        }
    };

    // Edit Order (optimistic update — no spinner)
    const editOrder = async (id, updatedData) => {
        // Extract plain object from FormData or use as-is
        const data = {};
        if (updatedData instanceof FormData) {
            updatedData.forEach((value, key) => {
                data[key] = value;
            });
        } else {
            Object.assign(data, updatedData);
        }

        // Optimistically update the order in Redux immediately
        dispatch(updateOrderInList({ id, data }));

        try {
            const updated = await updateOrder(id, updatedData);

            // Silent background refetch to sync with server (no loading spinner)
            refetchOrders({ ...params });

            return updated;
        } catch (err) {
            // Rollback: refetch the real data from server
            refetchOrders({ ...params });
            setError(err.response?.data?.message || "Failed to edit order");
            return err;
        }
    };

    const createDeliveryOrder = async (date) => {
        setLoading(true);
        try {
            const updated = await createOrder(date);

            fetchOrders({
                ...params,
            });

            return updated;
        } catch (err) {
            setError(err.response.data.message || "Failed to create product");
            return err;
        } finally {
            setLoading(false);
        }
    };

    const AddWhatsOrder = async (date) => {
        setLoading(true);
        try {
            const updated = await createWhatsOrder(date);

            fetchOrders({
                ...params,
            });

            return updated;
        } catch (err) {
            setError(err.response?.data?.message || "Failed to create product");
            throw err;
        } finally {
            setLoading(false);
        }
    };
    // Delete Order
    const deleteOrder = async (id) => {
        setLoading(true);
        try {
            await removeOrder(id);

            fetchOrders({
                ...params,
            });

            return true;
        } catch (err) {
            setError(err.message || "Failed to delete Order");
            return err;
        } finally {
            setLoading(false);
        }
    };

    const deleteOrders = async (deleteParams) => {
        setLoading(true);
        try {
            await removeOrders({
                ...deleteParams,
            });

            fetchOrders({
                ...params,
            });

            return true;
        } catch (err) {
            setError(err.message || "Failed to delete Order");
            return err;
        } finally {
            setLoading(false);
        }
    };

    /**
     * Soft-deletes one order for either vendor or delivery visibility and refreshes current listing filters.
     *
     * @param {number|string} id - Order id.
     * @param {"vendor"|"delivery"} deleteFor - Target audience visibility to remove.
     */
    const softDeleteOrder = async (id, deleteFor) => {
        setLoading(true);
        try {
            await softDeleteOrderRequest(id, deleteFor);

            fetchOrders({
                ...params,
            });

            return true;
        } catch (err) {
            setError(err.response?.data?.message || "Failed to soft delete order");
            return err;
        } finally {
            setLoading(false);
        }
    };
    return {
        orders,
        loading,
        error,
        fetchOrders,
        fetchOrderBYId,
        deleteOrder,
        editOrder,
        deleteOrders,
        softDeleteOrder,
        refetchOrders,
        createDeliveryOrder,
        AddWhatsOrder,
    };
};

export default useOrder;
