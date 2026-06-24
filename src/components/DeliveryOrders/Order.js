import { Ring } from "@uiball/loaders";
import { useDispatch, useSelector } from "react-redux";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { useState, useRef, useEffect, useCallback } from "react";
import { Toast } from "primereact/toast";
import { setPage } from "store/delvieryOrderSlice";
import DeleteItem from "components/Ui/DeleteItem/DeleteItem";
import { useSearchParams } from "react-router-dom";
import { Form } from "react-bootstrap";
import Order from "./Order/Order";
import { useGetVendorsDropdown } from "hooks/useVendors";
import { useGetUsersDropdown } from "hooks/useUser";
import Select from "react-select";
import { faMagnifyingGlass, faChartLine, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useDeliveryOrder from "hooks/useDeliveryOrder";
import TableColumnsMenu from "components/Ui/TableColumnsMenu/TableColumnsMenu";
import TableHead from "components/Ui/TableHead/TableHead";
import useTableColumnsConfig from "hooks/useTableColumnsConfig";
import FinancialsModal from "components/Order/FinancialsModal/FinancialsModal";

const COLUMNS = [
    { id: "id", label: "#", width: "10px" },
    { id: "name", label: "الاسم", width: "100px" },
    { id: "vendor", label: "المطعم", width: "80px" },
    { id: "total", label: "المجموع", width: "50px" },
    { id: "status", label: "الحاله", width: "100px" },
    { id: "prepTime", label: "وقت التحضير", width: "100px" },
    { id: "delivery", label: "الديلفرى", width: "100px" },
    { id: "type", label: "نوع الطلب", width: "100px" },
    { id: "createdAt", label: "وقت الانشاء", width: "100px" },
    { id: "deletedForVendor", label: "محذوف للمطعم", width: "80px" },
    { id: "deletedForDelivery", label: "محذوف للدلفري", width: "80px" },
    { id: "actions", label: "الاعدادات", width: "50px" },
];

const DeliveryOrders = (props) => {
    const adminInfo = useSelector((state) => state.auth.userData);
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedCity = searchParams.get("city");
    const resolvedCityId = adminInfo?.super_admin ? selectedCity || undefined : adminInfo?.cityId;

    const { vendors } = useGetVendorsDropdown({
        cityId: resolvedCityId,
    });
    const { users } = useGetUsersDropdown({
        role: "delivery",
        cityId: resolvedCityId,
    });
    const [deleteAllOrders, setDeleteAllOrders] = useState(false);
    const [deleteForType, setDeleteForType] = useState(null);
    const [singleSoftDeleteFor, setSingleSoftDeleteFor] = useState(null);
    const [showDelete, setShowDelete] = useState(false);
    const [showFinancials, setShowFinancials] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const {
        loading,
        fetchOrders,
        deleteOrder,
        deleteOrders,
        softDeleteOrder,
        editOrder,
        refetchOrders,
    } = useDeliveryOrder();

    const page = useSelector((state) => state.deliveryOrder.page);
    const data = useSelector((state) => state.deliveryOrder.orders);
    const pages = useSelector((state) => state.deliveryOrder.pages);
    const cities = useSelector((state) => state.city.cities);
    const dispatch = useDispatch();
    const toast = useRef(null);
    const [params, setParams] = useState(null);
    const { orderedColumns, visibleColumns, hiddenSet, toggleColumn, moveColumn, reset } =
        useTableColumnsConfig("delivery-orders", COLUMNS);

    const buildOrderParams = useCallback(() => {
        const nextParams = {
            page,
            size: 12,
        };

        if (searchParams.get("vendor")) {
            nextParams.vendorId = searchParams.get("vendor");
        }
        if (searchParams.get("delivery")) {
            nextParams.deliveryId = searchParams.get("delivery");
        }
        if (searchParams.get("status")) {
            nextParams.status = searchParams.get("status");
        }
        if (searchParams.get("startDate")) {
            nextParams.startDate = searchParams.get("startDate");
        }
        if (searchParams.get("endDate")) {
            nextParams.endDate = searchParams.get("endDate");
        }
        if (searchParams.get("search")) {
            nextParams.search = searchParams.get("search");
        }
        if (resolvedCityId) {
            nextParams.cityId = resolvedCityId;
        }

        const deletedFilter = searchParams.get("deletedForDelivery");
        if (deletedFilter === "true") {
            nextParams.deletedForDelivery = "true";
        } else if (deletedFilter !== "all") {
            nextParams.deletedForDelivery = "false";
        }

        return nextParams;
    }, [page, resolvedCityId, searchParams]);

    useEffect(() => {
        const newParams = buildOrderParams();
        setParams(newParams);
        fetchOrders(newParams);
    }, [buildOrderParams, fetchOrders]);

    useEffect(() => {
        const newParams = buildOrderParams();
        setParams(newParams);
        refetchOrders(newParams);
    }, [buildOrderParams, props.newOrder, refetchOrders]);

    const handleChangePage = (event, newPage) => {
        dispatch(setPage(newPage));
    };

    const showMessage = (type, head, content) => {
        toast.current.show({
            severity: type,
            summary: head,
            detail: content,
            life: 3000,
        });
    };

    const searchChangeHandler = (e) => {
        e.preventDefault();
        if (e.target[0].value !== "") {
            searchParams.set("search", e.target[0].value);
        }
        setSearchParams(searchParams);
        dispatch(setPage(1));
    };

    const setSelectedOrderValue = (vendor) => {
        setSelectedOrder(vendor);
        setDeleteAllOrders(false);
        setDeleteForType(null);
        setSingleSoftDeleteFor(null);
    };

    const toggleDelete = () => {
        setShowDelete((pre) => (pre = !pre));
    };

    const confirmDelete = async () => {
        try {
            const response = await deleteOrder(selectedOrder.id);
            // Assuming `response` contains information to check if the operation succeeded

            if (response) {
                showMessage("warn", "تم الحذف", "تم حذف الطلب بنجاح");
                closeDeleteDialog();
            } else {
                showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
            }
        } catch (err) {
            console.error("Error deleting order:", err);
            showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
        }
    };

    const deleteAll = async () => {
        try {
            const response = await deleteOrders({ ...params, deleteFor: deleteForType });

            if (response) {
                showMessage("warn", "تم الحذف", "تم حذف الطلبات بنجاح");
                closeDeleteDialog();
            } else {
                showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
            }
        } catch (err) {
            console.error("Error deleting order:", err);
            showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
        }
    };

    /**
     * Soft-deletes a single order from delivery view only, while keeping it for other audiences.
     *
     * @param {object} order - Order row payload.
     */
    const deleteSingleForDelivery = async (order) => {
        if (!order) {
            showMessage("error", "هناك خطأ", "لا يوجد طلب محدد");
            return;
        }

        try {
            const response = await softDeleteOrder(order.id, "delivery");

            if (response) {
                showMessage("warn", "تم الحذف", "تم حذف الطلب للدلفري");
                closeDeleteDialog();
                return;
            }

            showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
        } catch {
            showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
        }
    };

    const requestSingleSoftDeleteForDelivery = (order) => {
        setSelectedOrder(order);
        setDeleteAllOrders(false);
        setDeleteForType(null);
        setSingleSoftDeleteFor("delivery");
        setShowDelete(true);
    };

    const confirmSingleSoftDelete = async () => {
        await deleteSingleForDelivery(selectedOrder);
    };

    const closeDeleteDialog = () => {
        setShowDelete(false);
        setDeleteAllOrders(false);
        setDeleteForType(null);
        setSingleSoftDeleteFor(null);
    };

    const vendorOptions = vendors?.map((v) => ({
        value: v.id,
        label: v.name,
    }));

    return (
        <div className="items">
            <Toast style={{ direction: "rtl" }} ref={toast} position="top-left" />

            {loading ? (
                <div className="loadingSpinner">
                    <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                </div>
            ) : (
                <>
                    <div
                        className="row row-cols-2 row-cols-md-3 filters"
                        style={{ padding: "20px", alignItems: "center" }}
                    >
                        <div className="col">
                            <h6>المطاعم</h6>
                            <Select
                                options={[{ value: "", label: "الكل" }, ...vendorOptions]}
                                placeholder="اختر المطعم"
                                defaultValue={
                                    vendorOptions.find(
                                        (v) => v.value === +searchParams.get("vendor"),
                                    ) || { value: "", label: "الكل" }
                                }
                                isSearchable
                                onChange={(selected) => {
                                    if (!selected || selected.value === "") {
                                        searchParams.delete("vendor");
                                    } else {
                                        searchParams.set("vendor", selected.value);
                                    }
                                    setSearchParams(searchParams);
                                }}
                            />
                        </div>
                        <div className="col">
                            <h6>ديلفرى</h6>
                            <Form.Select
                                defaultValue={searchParams.get("delivery") || ""}
                                onChange={(e) => {
                                    if (e.target.value === "") {
                                        searchParams.delete("delivery");
                                        setSearchParams(searchParams);
                                    } else {
                                        searchParams.set("delivery", e.target.value);
                                        setSearchParams(searchParams);
                                    }
                                }}
                            >
                                <option value={""}>الكل</option>
                                {users?.map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.name}
                                    </option>
                                ))}
                            </Form.Select>
                        </div>
                        {adminInfo?.super_admin ? (
                            <div className="col">
                                <h6>المدينه</h6>
                                <Form.Select
                                    defaultValue={searchParams.get("city") || ""}
                                    onChange={(e) => {
                                        if (e.target.value === "") {
                                            searchParams.delete("city");
                                            setSearchParams(searchParams);
                                        } else {
                                            searchParams.set("city", e.target.value);
                                            setSearchParams(searchParams);
                                        }
                                    }}
                                >
                                    <option value={""}>الكل</option>
                                    {cities?.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name}
                                        </option>
                                    ))}
                                </Form.Select>
                            </div>
                        ) : null}
                        <div className="col">
                            <h6>الحاله</h6>
                            <Form.Select
                                defaultValue={searchParams.get("status") || ""}
                                onChange={(e) => {
                                    if (e.target.value === "") {
                                        searchParams.delete("status");
                                        setSearchParams(searchParams);
                                    } else {
                                        searchParams.set("status", e.target.value);
                                        setSearchParams(searchParams);
                                    }
                                }}
                            >
                                <option value={""}>الكل</option>
                                {status?.map((s) => (
                                    <option key={s.en} value={s.en}>
                                        {s.ar}
                                    </option>
                                ))}
                            </Form.Select>
                        </div>
                        <div className="col" style={{ marginTop: "15px" }}>
                            <h6>من</h6>
                            <input
                                className="form-control"
                                type="datetime-local"
                                lang="ar"
                                defaultValue={searchParams.get("startDate") || ""}
                                onChange={(e) => {
                                    console.log(e.target.value);

                                    if (e.target.value === "") {
                                        searchParams.delete("startDate");
                                        setSearchParams(searchParams);
                                    } else {
                                        searchParams.set("startDate", e.target.value);
                                        setSearchParams(searchParams);
                                    }
                                }}
                            />
                        </div>
                        <div className="col" style={{ marginTop: "15px" }}>
                            <h6>الى</h6>
                            <input
                                className="form-control"
                                type="datetime-local"
                                lang="ar"
                                defaultValue={searchParams.get("endDate") || ""}
                                onChange={(e) => {
                                    if (e.target.value === "") {
                                        searchParams.delete("endDate");
                                        setSearchParams(searchParams);
                                    } else {
                                        searchParams.set("endDate", e.target.value);
                                        setSearchParams(searchParams);
                                    }
                                }}
                            />
                        </div>
                        <div className="col" style={{ marginTop: "15px" }}>
                            <h6>الطلبات المحذوفة</h6>
                            <Form.Select
                                defaultValue={searchParams.get("deletedForDelivery") || ""}
                                onChange={(e) => {
                                    if (e.target.value === "") {
                                        searchParams.delete("deletedForDelivery");
                                    } else {
                                        searchParams.set("deletedForDelivery", e.target.value);
                                    }
                                    setSearchParams(searchParams);
                                }}
                            >
                                <option value={""}>إخفاء المحذوفة</option>
                                <option value="all">عرض الطلبات المحذوفة ايضا</option>
                                <option value="true">عرض الطلبات المحذوفة فقط</option>
                            </Form.Select>
                        </div>
                    </div>
                    <div className="controls">
                        <form style={{ display: "flex" }} onSubmit={searchChangeHandler}>
                            <input
                                type="search"
                                placeholder="البحث بالأسم "
                                defaultValue={searchParams.get("search") || ""}
                                onChange={(e) => {
                                    if (e.target.value === "") {
                                        searchParams.delete("search");
                                        setSearchParams(searchParams);
                                    }
                                }}
                                style={{ minWidth: "200px" }}
                                className="form-control"
                            />
                            <button type="submit" style={{ background: "transparent" }}>
                                <FontAwesomeIcon
                                    icon={faMagnifyingGlass}
                                    size="lg"
                                    color="#0f7f3d"
                                />
                            </button>
                        </form>
                        <div style={{ display: "flex", gap: "10px", marginRight: "auto" }}>
                            {adminInfo?.super_admin ? (
                                <button
                                    onClick={() => setShowFinancials(true)}
                                    style={{
                                        backgroundColor: "#0f7f3d",
                                        color: "#fff",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "6px",
                                    }}
                                >
                                    <FontAwesomeIcon icon={faChartLine} />
                                    عرض الملخص المالي
                                </button>
                            ) : null}
                            {params?.deliveryId ? (
                                <button
                                    onClick={() => {
                                        setDeleteAllOrders(true);
                                        setDeleteForType("delivery");
                                        toggleDelete();
                                    }}
                                    style={{
                                        backgroundColor: "red",
                                        color: "#fff",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "6px",
                                    }}
                                >
                                    <FontAwesomeIcon icon={faTrashCan} />
                                    حذف طلبات الدلفري
                                </button>
                            ) : null}
                            <TableColumnsMenu
                                orderedColumns={orderedColumns}
                                hiddenSet={hiddenSet}
                                toggleColumn={toggleColumn}
                                moveColumn={moveColumn}
                                reset={reset}
                            />
                        </div>
                    </div>
                    <div className="table-container">
                        <table>
                            <TableHead visibleColumns={visibleColumns} />
                            {data.length ? (
                                <tbody>
                                    {data.map((order) => (
                                        <Order
                                            key={order.id}
                                            order={order}
                                            visibleColumns={visibleColumns}
                                            setSelectedOrder={setSelectedOrder}
                                            setSelectedOrderValue={setSelectedOrderValue}
                                            toggleDelete={toggleDelete}
                                            editOrder={editOrder}
                                            showMessage={showMessage}
                                            onRequestDeleteForDelivery={
                                                requestSingleSoftDeleteForDelivery
                                            }
                                        />
                                    ))}
                                </tbody>
                            ) : (
                                <h4>لا يوجد طلبات!</h4>
                            )}
                        </table>
                    </div>
                    <Stack spacing={1}>
                        <Pagination
                            count={pages}
                            page={page}
                            shape="rounded"
                            color="#0f7f3d"
                            style={{ margin: "20px auto 0" }}
                            onChange={handleChangePage}
                        />
                    </Stack>
                    <DeleteItem
                        show={showDelete}
                        close={closeDeleteDialog}
                        loading={loading}
                        confirm={
                            deleteAllOrders
                                ? deleteAll
                                : singleSoftDeleteFor === "delivery"
                                  ? confirmSingleSoftDelete
                                  : confirmDelete
                        }
                    />
                    <FinancialsModal
                        show={showFinancials}
                        close={() => setShowFinancials(false)}
                        audience="delivery"
                        // Initial values for the modal's internal filter
                        // state. Inherited from the URL; once unlocked the
                        // modal manages its own filters and changes don't
                        // touch the page.
                        initialFilters={{
                            vendorId: searchParams.get("vendor") || "",
                            deliveryId: searchParams.get("delivery") || "",
                            cityId: searchParams.get("city") || "",
                            status: searchParams.get("status") || "",
                            startDate: searchParams.get("startDate") || "",
                            endDate: searchParams.get("endDate") || "",
                            search: searchParams.get("search") || "",
                            deletedForDelivery: searchParams.get("deletedForDelivery") || "",
                        }}
                        showMessage={showMessage}
                    />
                </>
            )}
        </div>
    );
};
export default DeliveryOrders;

const status = [
    { en: "not started", ar: "لم يبدأ", color: "#6c757d" }, // Gray: Neutral/Inactive
    { en: "started", ar: "تم البدء  ", color: "#17a2b8" }, // Cyan: In Progress
    { en: "preparing", ar: "قيد التحضير", color: "#ffc107" }, // Yellow: Preparing/Waiting
    { en: "finished", ar: "انتهى التحضير", color: "#28a745" }, // Green: Success/Completed
    { en: "in the way", ar: "في الطريق", color: "#007bff" }, // Blue: On its way
    { en: "complete", ar: "اكتمل", color: "#20c997" }, // Teal: Fully Complete
    { en: "cancel", ar: "مرفوض", color: "#dc3545" }, // Red: Cancelled/Rejected
    { en: "deleted", ar: "تم المسح", color: "#343a40" }, // Dark Gray: Deleted/Removed
];
