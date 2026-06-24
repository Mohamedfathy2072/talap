import { useEffect, useState } from "react";
import "./orderDetail.scss";
import { Ring } from "@uiball/loaders";
import { useParams } from "react-router-dom";
import useOrder from "hooks/useOrder";

const DeliveryOrderDetails = (props) => {
    const { loading, fetchOrderBYId } = useOrder();
    const [order, setOrder] = useState(null);
    const [date, setDate] = useState(new Date());
    const { id } = useParams();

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

    return (
        <div className={`add-product`}>
            {loading ? (
                <div className="loading-spinner center">
                    <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                </div>
            ) : null}
            <h3 style={{ marginBottom: "20px" }}>الطلب الخاص ب{order?.name}</h3>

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
                    </div>
                    <div className="col">
                        <div>
                            <span className="label">اسم المطعم:</span>
                            <span>{order?.vendor?.user.name}</span>
                        </div>
                        <div>
                            <span className="label">هاتف المطعم:</span>
                            <span>{order?.vendor?.user.phone}</span>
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
                            <span className="label">العنوان :</span>
                            <span>{order?.address}</span>
                        </div>
                        <div>
                            <span className="label">ملاحظات :</span>
                            <span>{order?.notes || "لا يوجد"}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default DeliveryOrderDetails;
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
