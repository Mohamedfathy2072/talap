import { Ring } from "@uiball/loaders";
import "assets/styles/table.scss";
import { useDispatch, useSelector } from "react-redux";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import useUser from "hooks/useUser";
import { setPage } from "store/userSlice";
import DeleteItem from "components/Ui/DeleteItem/DeleteItem";
import User from "./User/User";
import { useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import AddUser from "./AddUser/AddUser";
import EditUser from "./EditUser/EditUser";
import ChangePassword from "./ChangePassword/ChangePassword";
import { Form } from "react-bootstrap";
import useCity from "hooks/useCity";
import AddAreas from "./EditUser/AddArea";
import { api } from "api";
import { impersonateUser as impersonateUserURL } from "api/apiURLs";
import { authSliceActions } from "store/authSlice";
import { getStoredToken } from "utils/auth";
import TableColumnsMenu from "components/Ui/TableColumnsMenu/TableColumnsMenu";
import TableHead from "components/Ui/TableHead/TableHead";
import useTableColumnsConfig from "hooks/useTableColumnsConfig";

const COLUMNS = [
    { id: "select", label: "", width: "30px", pinned: true },
    { id: "id", label: "#", width: "10px" },
    { id: "name", label: "الاسم", width: "100px" },
    { id: "address", label: "العنوان", width: "80px" },
    { id: "city", label: "المدينه", width: "80px" },
    { id: "areasCount", label: "عدد المناطق", width: "80px" },
    { id: "role", label: "النوع", width: "50px" },
    { id: "block", label: "الحظر", width: "100px" },
    { id: "actions", label: "الاعدادات", width: "50px" },
];

const Users = () => {
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [showCopyAreas, setShowCopyAreas] = useState(false);

    const [showAddForm, setShowAddForm] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const { loading, fetchUsers, deleteUser, toggleBlockUser } = useUser();
    const page = useSelector((state) => state.user.page);
    const data = useSelector((state) => state.user.users);
    const pages = useSelector((state) => state.user.pages);
    const currentPage = useSelector((state) => state.user.page);
    const dispatch = useDispatch();
    const toast = useRef(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const { cities } = useCity();
    const { orderedColumns, visibleColumns, hiddenSet, toggleColumn, moveColumn, reset } =
        useTableColumnsConfig("users", COLUMNS);

    useEffect(() => {
        const newParams = {};
        newParams.page = page;
        newParams.size = 10;

        if (searchParams.get("search")) {
            newParams.search = searchParams.get("search");
        }
        if (searchParams.get("role")) {
            newParams.role = searchParams.get("role");
        }
        fetchUsers(newParams);
    }, [page, searchParams]);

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
            console.log(e.target[0].value);
            searchParams.set("role", e.target[0].value);
        }
        if (e.target[1].value !== "") {
            console.log(e.target[0].value);
            searchParams.set("search", e.target[1].value);
        }
        setSearchParams(searchParams);
        dispatch(setPage(1));
    };

    const toggleAddForm = () => {
        setShowAddForm((pre) => (pre = !pre));
    };

    const toggleEditForm = () => {
        setShowEditForm((pre) => (pre = !pre));
    };

    const setSelectedUserValue = (vendor) => {
        setSelectedUser(vendor);
    };

    const toggleDelete = () => {
        setShowDelete((pre) => (pre = !pre));
    };

    const toggleChangePassword = () => {
        setShowChangePassword((pre) => (pre = !pre));
    };

    const confirmDelete = async () => {
        try {
            const response = await deleteUser(selectedUser.id);
            // Assuming `response` contains information to check if the operation succeeded

            if (response) {
                showMessage("warn", "تم الحذف", "تم حذف المستخدم بنجاح");
                toggleDelete();
            } else {
                showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
            }
        } catch (err) {
            console.error("Error deleting user:", err);
            showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
        }
    };

    const handleImpersonate = async (user) => {
        try {
            const response = await api.post(`${impersonateUserURL}/${user.id}`);
            dispatch(
                authSliceActions.startImpersonation({
                    impersonatedUser: response.data.user,
                    originalToken: getStoredToken(),
                }),
            );
            showMessage("info", "انتحال هوية", `أنت الآن تتصفح كـ ${user.name}`);
        } catch (err) {
            showMessage("error", "هناك خطأ", err.response?.data?.message || "حدث خطأ غير متوقع");
        }
    };

    const handleToggleBlock = async (user) => {
        try {
            const response = await toggleBlockUser(user.id);

            if (response) {
                showMessage(
                    response.user?.isBlocked ? "warn" : "success",
                    response.user?.isBlocked ? "تم الحظر" : "تم إلغاء الحظر",
                    response.message,
                );
            } else {
                showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
            }
        } catch (_err) {
            showMessage("error", "هناك خطأ", "حدث خطأ غير متوقع");
        }
    };

    return (
        <div className="items">
            <Toast style={{ direction: "rtl" }} ref={toast} position="top-left" />

            {loading ? (
                <div className="loadingSpinner">
                    <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                </div>
            ) : (
                <>
                    <div className="controls">
                        <form style={{ display: "flex" }} onSubmit={searchChangeHandler}>
                            <Form.Select
                                defaultValue={searchParams.get("role") || ""}
                                onChange={(e) => {
                                    if (e.target.value === "") {
                                        searchParams.delete("role");
                                        setSearchParams(searchParams);
                                    }
                                }}
                            >
                                <option value={""}>الكل</option>
                                <option value={"delivery"}>عامل توصيل</option>
                                <option value={"customer"}>مستخدم</option>
                                <option value={"vendor"}>مطعم</option>
                                <option value={"admin"}>مشرف</option>
                            </Form.Select>
                            <input
                                type="search"
                                placeholder="البحث بالهاتف "
                                defaultValue={searchParams.get("search") || ""}
                                onChange={(e) => {
                                    if (e.target.value === "") {
                                        searchParams.delete("search");
                                        setSearchParams(searchParams);
                                    }
                                }}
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
                        <div>
                            <button className="button" onClick={toggleAddForm}>
                                إضافه مستخدم
                            </button>
                            <button
                                className="button"
                                style={{ opacity: selectedUsers.length === 0 ? 0.6 : 1 }}
                                disabled={selectedUsers.length === 0}
                                onClick={() => setShowCopyAreas(true)}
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
                                                data?.length > 0 &&
                                                data.every((v) => selectedUsers.includes(v.id))
                                            }
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedUsers((prev) => {
                                                        const pageIds = data.map((v) => v.id);
                                                        return Array.from(
                                                            new Set([...prev, ...pageIds]),
                                                        );
                                                    });
                                                } else {
                                                    setSelectedUsers((prev) => {
                                                        const pageIds = data.map((v) => v.id);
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
                            {data.length ? (
                                <tbody>
                                    {data.map((user) => (
                                        <User
                                            key={user.id}
                                            user={user}
                                            visibleColumns={visibleColumns}
                                            setSelectedUser={setSelectedUser}
                                            toggleEditForm={toggleEditForm}
                                            setSelectedUserValue={setSelectedUserValue}
                                            selectedUsers={selectedUsers}
                                            setSelectedUsers={setSelectedUsers}
                                            toggleDelete={toggleDelete}
                                            toggleChangePassword={toggleChangePassword}
                                            onToggleBlock={handleToggleBlock}
                                            onImpersonate={handleImpersonate}
                                        />
                                    ))}
                                </tbody>
                            ) : (
                                <h4>لا يوجد مطاعم!</h4>
                            )}
                        </table>
                    </div>
                    <Stack spacing={1}>
                        <Pagination
                            count={pages}
                            defaultPage={currentPage}
                            shape="rounded"
                            color="#0f7f3d"
                            style={{ margin: "20px auto 0" }}
                            onChange={handleChangePage}
                        />
                    </Stack>
                    <AddUser
                        show={showAddForm}
                        close={toggleAddForm}
                        showMessage={showMessage}
                        cities={cities}
                    />
                    <EditUser
                        show={showEditForm}
                        close={toggleEditForm}
                        showMessage={showMessage}
                        user={selectedUser}
                        cities={cities}
                    />
                    <DeleteItem
                        show={showDelete}
                        close={toggleDelete}
                        loading={loading}
                        confirm={confirmDelete}
                    />
                    <ChangePassword
                        show={showChangePassword}
                        close={toggleChangePassword}
                        showMessage={showMessage}
                        user={selectedUser}
                    />
                    <AddAreas
                        show={showCopyAreas}
                        close={() => setShowCopyAreas(false)}
                        showMessage={showMessage}
                        selectedUsers={selectedUsers}
                        cities={cities}
                    />
                </>
            )}
        </div>
    );
};
export default Users;
