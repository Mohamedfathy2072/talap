import { Ring } from "@uiball/loaders";
import "assets/styles/table.scss";
import { useGetVendors, useUpdateVendor, useRemoveVendor } from "hooks/useVendors";
import { useDispatch, useSelector } from "react-redux";
import Vendor from "./Vendor/Vendor";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { filterDateByName, setPage, filterDateByCity } from "store/vendorSlice";
import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import DeleteItem from "components/Ui/DeleteItem/DeleteItem";
import { NavLink } from "react-router-dom";
import { Form } from "react-bootstrap";
import VendorScheduleModal from "./EditVendor/VendorScheduleModal";
import VendorScheduleSingleModal from "./EditVendor/VendorScheduleSingleModal";
import CopyCosts from "./EditVendor/CopyCosts";
import useVendorCategories from "hooks/useVendorCategories";
import TableColumnsMenu from "components/Ui/TableColumnsMenu/TableColumnsMenu";
import TableHead from "components/Ui/TableHead/TableHead";
import useTableColumnsConfig from "hooks/useTableColumnsConfig";

const COLUMNS = [
    { id: "select", label: "", width: "30px", pinned: true },
    { id: "id", label: "#", width: "10px" },
    { id: "name", label: "الاسم", width: "100px" },
    { id: "address", label: "العنوان", width: "80px" },
    { id: "city", label: "المدينه", width: "80px" },
    { id: "areas", label: "المناطق", width: "50px" },
    { id: "status", label: "الحاله", width: "100px" },
    { id: "schedule", label: "مواعيد العمل", width: "100px" },
    { id: "categories", label: "التصنيف", width: "100px" },
    { id: "type", label: "النوع", width: "100px" },
    { id: "actions", label: "الاعدادات", width: "50px" },
];

/**
 * Vendor list page with server-side pagination and fast inline admin actions.
 * Filters live in Redux so refetches stay consistent across pagination and mutations.
 */
const Vendors = () => {
    const [selectedVendors, setSelectedVendors] = useState([]);
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [showCopyCosts, setShowCopyCosts] = useState(false);

    const [showDelete, setShowDelete] = useState(false);
    const [selectedVendor, setSelectedVendor] = useState(null);
    const getVendorsQuery = useGetVendors();
    const updateVendorMutation = useUpdateVendor();
    const removeVendorMutation = useRemoveVendor();
    const vendors = useSelector((state) => state.vendor.vendors);
    const pages = useSelector((state) => state.vendor.pages);
    const currentPage = useSelector((state) => state.vendor.currentPage);
    const cityFilter = useSelector((state) => state.vendor.cityFilter);
    const dispatch = useDispatch();
    const toast = useRef(null);
    const cities = useSelector((state) => state.city.cities);
    const adminInfo = useSelector((state) => state.auth.userData);
    const { categories } = useVendorCategories();
    const { orderedColumns, visibleColumns, hiddenSet, toggleColumn, moveColumn, reset } =
        useTableColumnsConfig("vendors", COLUMNS);

    const [showVendorScheduleModal, setShowVendorScheduleModal] = useState(false);
    const [activeVendorId, setActiveVendorId] = useState(null);
    // Local controlled value for the name search input.
    // We debounce dispatching to Redux (and thus to the API) by 400ms so we don't
    // fire one request per keystroke. The input value is never reset because it is
    // controlled here rather than in the server-fetch cycle.
    const [nameSearch, setNameSearch] = useState("");
    const categoryOptions = (categories || []).map((category) => ({
        value: category.id,
        label: category.name,
    }));

    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(filterDateByName(nameSearch));
        }, 400);
        return () => clearTimeout(timer);
    }, [nameSearch, dispatch]);

    const openScheduleModal = (vendorId) => {
        setActiveVendorId(vendorId);
        setShowVendorScheduleModal(true);
    };

    useEffect(() => {
        if (!adminInfo?.super_admin) {
            dispatch(filterDateByCity(adminInfo.cityId));
        }
    }, [adminInfo, dispatch]);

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

    const searchChangeCity = (e) => {
        dispatch(filterDateByCity(e.target.value));
    };
    const setSelectedVendorValue = (vendor) => {
        setSelectedVendor(vendor);
    };

    const toggleDelete = () => {
        setShowDelete((pre) => (pre = !pre));
    };

    const confirmDelete = async () => {
        try {
            await removeVendorMutation.mutateAsync(selectedVendor.id);
            showMessage("warn", "تم الحذف", "تم حذف المطعم بنجاح");
            toggleDelete();
        } catch (err) {
            console.error("Error deleting vendor:", err);
            showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
        }
    };

    return (
        <div className="items">
            <Toast style={{ direction: "rtl" }} ref={toast} position="top-left" />

            {getVendorsQuery.loading ? (
                <div className="loadingSpinner">
                    <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                </div>
            ) : (
                <>
                    <div className="controls">
                        <div>
                            <NavLink to={"add"} className="button">
                                إضافه مطعم
                            </NavLink>
                            <button
                                className="button"
                                style={{ opacity: selectedVendors.length === 0 ? 0.6 : 1 }}
                                disabled={selectedVendors.length === 0}
                                onClick={() => setShowScheduleModal(true)}
                            >
                                تحديد مواعيد العمل
                            </button>
                            <button
                                className="button"
                                style={{ opacity: selectedVendors.length === 0 ? 0.6 : 1 }}
                                disabled={selectedVendors.length === 0}
                                onClick={() => setShowCopyCosts(true)}
                            >
                                نسخ المناطق
                            </button>
                        </div>
                        <div style={{ marginInlineStart: "auto" }}>
                            <TableColumnsMenu
                                orderedColumns={orderedColumns}
                                hiddenSet={hiddenSet}
                                toggleColumn={toggleColumn}
                                moveColumn={moveColumn}
                                reset={reset}
                            />
                        </div>
                    </div>
                    <div className="controls">
                        <div style={{ display: "flex", gap: "10px" }}>
                            <input
                                type="search"
                                placeholder="البحث بإستخدام الاسم "
                                className="form-control"
                                value={nameSearch}
                                onChange={(e) => setNameSearch(e.target.value)}
                            />
                            {adminInfo?.super_admin ? (
                                <Form.Select value={cityFilter} onChange={searchChangeCity}>
                                    <option value={""}>الكل</option>
                                    {cities?.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name}
                                        </option>
                                    ))}
                                </Form.Select>
                            ) : null}
                        </div>
                    </div>
                    <div className="table-container">
                        <table>
                            <TableHead
                                visibleColumns={visibleColumns}
                                headerRenderers={{
                                    select: () => (
                                        <input
                                            type="checkbox"
                                            className="form-check-input"
                                            checked={
                                                vendors?.length > 0 &&
                                                vendors.every((v) =>
                                                    selectedVendors.includes(v.vendorId),
                                                )
                                            }
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedVendors((prev) => {
                                                        const pageIds = vendors.map(
                                                            (v) => v.vendorId,
                                                        );
                                                        return Array.from(
                                                            new Set([...prev, ...pageIds]),
                                                        );
                                                    });
                                                } else {
                                                    setSelectedVendors((prev) => {
                                                        const pageIds = vendors.map(
                                                            (v) => v.vendorId,
                                                        );
                                                        return prev.filter(
                                                            (id) => !pageIds.includes(id),
                                                        );
                                                    });
                                                }
                                            }}
                                        />
                                    ),
                                }}
                            />
                            <tbody>
                                {vendors ? (
                                    vendors.map((vendor) => (
                                        <Vendor
                                            key={vendor.id}
                                            vendor={vendor}
                                            visibleColumns={visibleColumns}
                                            updateVendor={(data) =>
                                                updateVendorMutation.mutateAsync(data)
                                            }
                                            categoryOptions={categoryOptions}
                                            showMessage={showMessage}
                                            setSelectedVendor={setSelectedVendor}
                                            setSelectedVendorValue={setSelectedVendorValue}
                                            toggleDelete={toggleDelete}
                                            selectedVendors={selectedVendors}
                                            setSelectedVendors={setSelectedVendors}
                                            openScheduleModal={openScheduleModal}
                                        />
                                    ))
                                ) : (
                                    <h4>لا يوجد مطاعم!</h4>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Stack spacing={1}>
                        <Pagination
                            count={pages}
                            page={currentPage}
                            shape="rounded"
                            color="#0f7f3d"
                            style={{ margin: "20px auto 0" }}
                            onChange={handleChangePage}
                        />
                    </Stack>

                    <DeleteItem
                        show={showDelete}
                        close={toggleDelete}
                        loading={getVendorsQuery.loading || removeVendorMutation.isPending}
                        confirm={confirmDelete}
                    />
                    <VendorScheduleModal
                        show={showScheduleModal}
                        onClose={() => setShowScheduleModal(false)}
                        vendorIds={selectedVendors}
                    />
                    <VendorScheduleSingleModal
                        show={showVendorScheduleModal}
                        vendorId={activeVendorId}
                        onClose={() => setShowVendorScheduleModal(false)}
                    />
                    <CopyCosts
                        show={showCopyCosts}
                        close={() => setShowCopyCosts(false)}
                        showMessage={showMessage}
                        selectedVendors={selectedVendors}
                    />
                </>
            )}
        </div>
    );
};
export default Vendors;
