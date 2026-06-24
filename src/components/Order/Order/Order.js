import DropDownButtons from "components/Ui/DropDownButtons/DropDownButtons";
import MenuSimple from "./Dropdown";
import { NavLink } from "react-router-dom";
import UpdateTime from "./updateTime";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import {
    faMapLocationDot,
    faPrint,
    faShop,
    faUser,
    faBell,
    faCopy,
    faRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import { useSelector } from "react-redux";
import Select from "react-select";
import { useRef, useState } from "react";
import TableBodyCells from "components/Ui/TableBodyCells/TableBodyCells";
import { useReactToPrint } from "react-to-print";
import Receipt from "../Receipt";
import { getOrder, notifyVendor } from "services/order";
import { buildOrderClipboardText, copyTextToClipboard } from "util/orderClipboard";
import DeleteItem from "components/Ui/DeleteItem/DeleteItem";

const Order = (props) => {
    const adminInfo = useSelector((state) => state.auth.userData);

    const date = new Date(props.order.createdAt);
    const updateTime = async (time) => {
        const fm = new FormData();
        fm.append("time", time);
        await props.editOrder(props.order.id, fm, "normal");
    };

    const componentRef = useRef(null);
    const [notifying, setNotifying] = useState(false);
    const [copyingOrderData, setCopyingOrderData] = useState(false);
    const [showResetDelivery, setShowResetDelivery] = useState(false);
    const [resettingDelivery, setResettingDelivery] = useState(false);
    const [hoveringReset, setHoveringReset] = useState(false);

    const handleNotifyVendor = async () => {
        if (notifying) return;
        setNotifying(true);
        try {
            await notifyVendor(props.order.id);
            props.showMessage?.("success", "تم الارسال", "تم إرسال الإشعار بنجاح");
        } catch {
            props.showMessage?.("error", "فشل الارسال", "فشل إرسال الإشعار");
        } finally {
            setNotifying(false);
        }
    };

    /**
     * Fetches full order details by id, then copies a concise vendor-facing Arabic summary.
     */
    const handleCopyOrderData = async () => {
        if (copyingOrderData) return;

        setCopyingOrderData(true);
        try {
            const response = await getOrder(props.order.id);
            const fullOrder = response?.order || props.order;
            const orderDataAsText = buildOrderClipboardText(fullOrder);

            await copyTextToClipboard(orderDataAsText);
            props.showMessage?.("success", "تم النسخ", "تم نسخ بيانات الطلب");
        } catch {
            props.showMessage?.("error", "فشل النسخ", "تعذر نسخ بيانات الطلب");
        } finally {
            setCopyingOrderData(false);
        }
    };

    const deliveriesOptions = props.users
        ?.filter((u) => u.cityId === +props.order?.cityId)
        .map((v) => ({
            value: v.id,
            label: v.name,
        }));

    // Pass `null` (not `undefined`) when no match — undefined would put react-select
    // into uncontrolled mode and the previous selection would stay visible after clear.
    const selectedDelivery =
        deliveriesOptions.find((opt) => opt.value === props.order?.deliveryId) || null;

    const updateDelivery = async (deliveryId) => {
        const fm = new FormData();
        fm.append("status", "in the way");
        fm.append("deliveryId", deliveryId);
        await props.editOrder(props.order.id, fm);
    };

    const confirmResetDelivery = async () => {
        if (resettingDelivery) return;
        setResettingDelivery(true);
        try {
            // Send as JSON (plain object) so `deliveryId: null` is unambiguous
            // on the server — FormData stringifies values, which makes "clear"
            // intent harder to express.
            await props.editOrder(props.order.id, {
                status: "finished",
                deliveryId: null,
            });
            setShowResetDelivery(false);
        } finally {
            setResettingDelivery(false);
        }
    };

    const handlePrint = useReactToPrint({
        content: () => {
            const printableComponent = componentRef.current;

            if (printableComponent) {
                printableComponent.classList.remove("hidden");
            }
            return printableComponent;
        },
        onAfterPrint: () => {
            const printableComponent = componentRef.current;
            if (printableComponent) {
                printableComponent.classList.add("hidden");
            }
        },
    });

    const cellRenderers = {
        id: () => (
            <td style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                {props.order?.type === "normal" ? (
                    <FontAwesomeIcon icon={faUser} size="lg" color="green" />
                ) : props.order?.type === "delivery" ? (
                    <FontAwesomeIcon icon={faShop} size="lg" color="red" />
                ) : (
                    <FontAwesomeIcon icon={faWhatsapp} size="xl" color="#ff9500ff" />
                )}
                <NavLink
                    style={{ color: "blue" }}
                    to={
                        props.order?.type === "normal"
                            ? `${props.order?.id}`
                            : `/deliveryOrders/${props.order?.id}`
                    }
                >
                    {props.order?.id}
                </NavLink>
            </td>
        ),
        name: () => (
            <td className="name">
                <span>
                    <div>
                        <h6>{props.order?.name}</h6>
                        <p>{props.order?.phone}</p>
                        {props.order?.lat &&
                        props.order?.lat.trim() !== props.order?.phone.trim() ? (
                            <p>{props.order?.lat}</p>
                        ) : null}
                    </div>
                </span>
            </td>
        ),
        vendor: () => <td>{props.order?.vendor?.user.name}</td>,
        total: () => <td>{props.order?.total} شيكل</td>,
        status: () => (
            <td>
                <MenuSimple
                    id={props.order.id}
                    updateOrder={props.editOrder}
                    status={props.order?.status}
                    showMessage={props.showMessage}
                />
            </td>
        ),
        prepTime: () => (
            <td>
                <UpdateTime updateTime={updateTime} value={props.order?.time} />
            </td>
        ),
        delivery: () => (
            <td>
                {props.order?.status === "complete" && props.order?.deliveryId ? (
                    props.order.delivery.user.name
                ) : adminInfo.role !== "vendor" ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Select
                            options={deliveriesOptions}
                            styles={{
                                container: (base) => ({
                                    ...base,
                                    width: "150px",
                                }),
                            }}
                            placeholder="اختر الديلفري"
                            value={selectedDelivery}
                            isSearchable
                            onChange={(selected) => {
                                updateDelivery(selected?.value);
                            }}
                        />
                        {props.order?.deliveryId ? (
                            <button
                                type="button"
                                onClick={() => setShowResetDelivery(true)}
                                onMouseEnter={() => setHoveringReset(true)}
                                onMouseLeave={() => setHoveringReset(false)}
                                title="إلغاء تعيين الديلفري"
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: "32px",
                                    height: "32px",
                                    padding: 0,
                                    backgroundColor: hoveringReset ? "#dc3545" : "transparent",
                                    color: hoveringReset ? "#fff" : "#dc3545",
                                    border: "1.5px solid #dc3545",
                                    borderRadius: "5px",
                                    cursor: "pointer",
                                    transition: "background-color 150ms ease, color 150ms ease",
                                }}
                            >
                                <FontAwesomeIcon icon={faRotateLeft} />
                            </button>
                        ) : null}
                    </div>
                ) : (
                    "لا يوجد"
                )}
            </td>
        ),
        type: () => <td>{props.order.lang === "delivery" ? "توصيل" : "استلام"}</td>,
        isFree: () => <td>{props.order.isFree ? "مجاني" : "غير مجاني"}</td>,
        createdAt: () => <td>{date.toLocaleString()}</td>,
        hasVendorStatement: () => (
            <td style={{ color: props.order.vendor_statement_id ? "red" : "green" }}>
                {props.order.vendor_statement_id ? (
                    <NavLink
                        to={`/statements/${props.order.vendor_statement_id}`}
                        style={{ color: "red", textDecoration: "underline" }}
                    >{`#${props.order.vendor_statement_id}`}</NavLink>
                ) : (
                    "—"
                )}
            </td>
        ),
        deletedForVendor: () => (
            <td style={{ color: props.order.deleted_for_vendor ? "red" : "green" }}>
                {props.order.deleted_for_vendor ? "نعم" : "لا"}
            </td>
        ),
        deletedForDelivery: () => (
            <td style={{ color: props.order.deleted_for_delivery ? "red" : "green" }}>
                {props.order.deleted_for_delivery ? "نعم" : "لا"}
            </td>
        ),
        actions: () => (
            <td
                style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                    paddingTop: "10px",
                }}
            >
                <a
                    href={`https://wa.me/972${props.order?.phone.slice(
                        1,
                    )}?text="مرحبا طلبت طلبية من تطبيق طلباتك"`}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <FontAwesomeIcon icon={faWhatsapp} size="xl" />
                </a>
                <a onClick={handlePrint}>
                    <FontAwesomeIcon icon={faPrint} size="xl" color="blue" />
                </a>
                <a
                    onClick={handleCopyOrderData}
                    style={{
                        cursor: copyingOrderData ? "not-allowed" : "pointer",
                        opacity: copyingOrderData ? 0.5 : 1,
                    }}
                    title="نسخ بيانات الطلب"
                >
                    <FontAwesomeIcon icon={faCopy} size="xl" color="#0f7f3d" />
                </a>
                {props.order?.location && (
                    <a href={props.order?.location} target="_blank" rel="noopener noreferrer">
                        <FontAwesomeIcon icon={faMapLocationDot} size="xl" color="red" />
                    </a>
                )}
                <a
                    onClick={handleNotifyVendor}
                    style={{
                        cursor: notifying ? "not-allowed" : "pointer",
                        opacity: notifying ? 0.5 : 1,
                    }}
                    title="إرسال إشعار للمطعم"
                >
                    <FontAwesomeIcon icon={faBell} size="xl" color="#f59e0b" />
                </a>
                <DropDownButtons
                    vendor={props.vendor}
                    edit={
                        adminInfo.role !== "vendor"
                            ? () => {
                                  props.setSelectedOrderValue(props.order);
                                  props.toggleEdit();
                              }
                            : undefined
                    }
                    delete={
                        adminInfo.role !== "vendor"
                            ? () => {
                                  props.setSelectedOrderValue(props.order);
                                  props.toggleDelete();
                              }
                            : undefined
                    }
                    deleteForVendor={
                        adminInfo.role !== "vendor"
                            ? () => {
                                  props.onRequestDeleteForVendor?.(props.order);
                              }
                            : undefined
                    }
                    deleteForVendorDisabled={props.order.deleted_for_vendor}
                ></DropDownButtons>
            </td>
        ),
    };

    return (
        <tr className="item" style={{ maxHeight: "100px" }}>
            <TableBodyCells visibleColumns={props.visibleColumns} renderers={cellRenderers} />
            <Receipt ref={componentRef} order={props.order} />
            <DeleteItem
                show={showResetDelivery}
                close={() => setShowResetDelivery(false)}
                confirm={confirmResetDelivery}
                loading={resettingDelivery}
                icon={faRotateLeft}
                title="إعادة تعيين الطلب"
                message="هل تريد إلغاء تعيين الديلفري وإعادة الطلب إلى انتهى التحضير؟"
                confirmLabel="إعادة التعيين"
            />
        </tr>
    );
};

export default Order;
