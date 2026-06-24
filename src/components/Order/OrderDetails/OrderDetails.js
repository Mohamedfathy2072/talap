import { useEffect, useRef, useState } from "react";
import "./orderDetail.scss";
import { Ring } from "@uiball/loaders";
import { useParams } from "react-router-dom";
import useOrder from "hooks/useOrder";
import Receipt from "../Receipt";
import { useReactToPrint } from "react-to-print";
import { buildOrderClipboardText, copyTextToClipboard } from "util/orderClipboard";

const OrderDetails = (props) => {
    const { loading, fetchOrderBYId } = useOrder();
    const [order, setOrder] = useState(null);
    const [date, setDate] = useState(new Date());
    const { id } = useParams();
    const componentRef = useRef(null);
    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await fetchOrderBYId(id);
                setOrder(response);
                const newDate = new Date(response.createdAt);
                // newDate.setHours(newDate.getHours() + 1); // Add 1 hour
                setDate(newDate);
            } catch (error) {
                console.log(error);
            }
        };
        fetchOrder();
    }, [id]);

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

    /**
     * Copies a concise vendor-facing Arabic summary for quick sharing.
     */
    const handleCopyOrderData = async () => {
        if (!order) {
            return;
        }

        const orderDataAsText = buildOrderClipboardText(order);

        try {
            await copyTextToClipboard(orderDataAsText);
            props.showMessage?.("success", "تم النسخ", "تم نسخ بيانات الطلب");
        } catch {
            props.showMessage?.("error", "فشل النسخ", "تعذر نسخ بيانات الطلب");
        }
    };
    return (
        <>
            <div className={`add-product`}>
                {loading ? (
                    <div className="loading-spinner center">
                        <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                    </div>
                ) : null}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 20,
                        marginBottom: "20px",
                    }}
                >
                    <h3 style={{ margin: 0 }}>الطلب الخاص ب{order?.name}</h3>
                    <button onClick={handlePrint}>🖨️ طباعة الإيصال</button>
                    <button onClick={handleCopyOrderData}>📋 نسخ بيانات الطلب</button>
                </div>

                <div className="orderDetails">
                    <div className="row row-cols-2 row-cols-md-3">
                        <div className="col">
                            <div>
                                <span className="label">رقم الطلبيه:</span>
                                <span>{order?.id}</span>
                            </div>
                            <div>
                                <span className="label">وقت الطلب:</span>
                                <span>{date.toLocaleString()}</span>
                            </div>
                            <div>
                                <span className="label">اسم العميل:</span>
                                <span>{order?.name}</span>
                            </div>
                            <div>
                                <span className="label">هاتف العميل:</span>
                                <span>{order?.phone}</span>
                            </div>
                            {order?.lat && order?.lat.trim() !== order?.phone.trim() ? (
                                <div>
                                    <span className="label">هاتف العميل 2:</span>
                                    <span>{order?.lat}</span>
                                </div>
                            ) : null}
                            <div>
                                <span className="label">رقم المستخدم:</span>
                                <span>{order?.user?.phone}</span>
                            </div>
                        </div>
                        <div className="col">
                            <div>
                                <span className="label">اسم المطعم:</span>
                                <span>{order?.cart_products[0]?.product?.user.name}</span>
                            </div>
                            <div>
                                <span className="label">هاتف المطعم:</span>
                                <span>{order?.cart_products[0]?.product?.user.phone}</span>
                            </div>
                            <div>
                                <span className="label">حاله الطلب:</span>
                                <span
                                    style={{
                                        color: status.find((s) => s.en === order?.status)?.color,
                                    }}
                                >
                                    {status.find((s) => s.en === order?.status)?.ar}
                                </span>
                            </div>
                        </div>
                        <div className="col">
                            <div>
                                <span className="label">الكميه :</span>
                                <span>{order?.total_quantity}</span>
                            </div>
                            <div>
                                <span className="label">قيمه الطلب:</span>
                                <span>{order?.subtotal} شيكل</span>
                            </div>
                            <div>
                                <span className="label">الشحن :</span>
                                <span>{order?.shipping} شيكل</span>
                            </div>
                            <div>
                                <span className="label">المجموع:</span>
                                <span>{order?.total} شيكل</span>
                            </div>
                        </div>
                    </div>
                    <div className="row row-cols-1">
                        <div className="col">
                            <div>
                                <span className="label">الديلفرى :</span>
                                <span>
                                    {order?.delivery
                                        ? order.delivery.user.name
                                        : "لم يتم قبول الطلب حتي الان"}
                                </span>
                            </div>
                            <div>
                                <span className="label">هاتف الديلفرى:</span>
                                <span>
                                    {order?.delivery
                                        ? order.delivery.user.phone
                                        : "لم يتم قبول الطلب حتي الان"}
                                </span>
                            </div>
                            <div>
                                <span className="label">المنطقة :</span>
                                <span>{order?.area?.name || "غير محدد"}</span>
                            </div>
                            <div>
                                <span className="label">العنوان :</span>
                                <span>{order?.address}</span>
                            </div>
                            <div>
                                <span className="label">ملاحظات :</span>
                                <span>{order?.notes || "لا يوجد"}</span>
                            </div>
                        </div>
                    </div>
                    <h3>المنتجات المطلوبه</h3>

                    <div
                        className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4"
                        style={{ marginBottom: "50px" }}
                    >
                        {order?.cart_products?.map((product) => (
                            <div className="col" key={product.id}>
                                <div className="cart-product">
                                    <h6>{product.product.title}</h6>
                                    <div>
                                        <span className="label">السعر :</span>
                                        <span>{product.product.price} شيكل</span>
                                    </div>
                                    <div>
                                        <span className="label">العدد :</span>
                                        <span>{product.quantity}</span>
                                    </div>
                                    <div>
                                        <span className="label">ملاحظات :</span>
                                        <span>{product.notes || "لا يوجد"}</span>
                                    </div>
                                    <span style={{ marginBottom: "10px" }} className="label">
                                        الاضافات
                                    </span>
                                    {product.options.map((addition) => (
                                        <div key={addition.id}>
                                            <span>{addition.name}</span>
                                            <span>{addition.value} شيكل</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="print-container">
                <Receipt ref={componentRef} order={order} />
            </div>
        </>
    );
};
export default OrderDetails;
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
