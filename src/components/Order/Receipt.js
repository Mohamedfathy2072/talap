import React, { forwardRef } from "react";
import "./receipt.scss";

const Receipt = forwardRef(({ order, className = "hidden" }, ref) => {
    return (
        <div ref={ref} className={`receipt ${className}`.trim()}>
            <h6>طلب رقم {order?.id}</h6>
            <hr color="black" />

            <div className="info">
                <p>اسم العميل : {order?.name}</p>
                <p>هاتف العميل : {order?.phone}</p>
                <p>العنوان : {order?.address}</p>
            </div>

            {order?.cart_products?.map((product, i) => (
                <div key={i} className="item">
                    <p>
                        • {product.product.title} - {product.subtotal} شيكل
                    </p>
                    <p>العدد : {product.quantity}</p>
                    <p>ملاحظات : {product.notes || "لا يوجد"}</p>

                    {product.options?.length > 0 && (
                        <>
                            <p>الإضافات:</p>
                            {product.options.map((addition, idx) => (
                                <span key={idx}>{addition.name} - </span>
                            ))}
                        </>
                    )}
                </div>
            ))}

            <p>قيمة الطلب : {order?.subtotal} شيكل</p>
            <p>الشحن : {order?.shipping} شيكل</p>

            <p className="total">المجموع : {order?.total} شيكل</p>
        </div>
    );
});

Receipt.displayName = "Receipt";

export default Receipt;
