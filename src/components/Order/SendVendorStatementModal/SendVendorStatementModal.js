import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose, faFileInvoiceDollar } from "@fortawesome/free-solid-svg-icons";

import { Form } from "react-bootstrap";
import { CSSTransition } from "react-transition-group";
import { Ring } from "@uiball/loaders";

import { useCreateStatement, usePreviewStatement } from "hooks/useStatements";
import {
    DEFAULT_VENDOR_PERCENTAGE,
    formatStatNumber,
    parsePercentageInput,
} from "utils/percentage";

/**
 * Modal that lets an admin compose, preview, and send a vendor account
 * statement (كشف حساب). It re-fetches the preview from the server every
 * time the inputs change, so the totals shown to the admin always reflect
 * the exact filter the create endpoint will apply (and the rendered
 * WhatsApp body is the server-rendered string — single source of truth).
 *
 * Props:
 * - show:      whether the modal is open
 * - close:     close callback
 * - vendor:    selected vendor object {id, name, order_percentage}; required
 * - cityId:    optional, used as backstop for create payload (server resolves from vendor)
 * - showMessage(severity, head, body): toast helper from parent
 * - initialStartDate / initialEndDate: optional ISO strings to prefill the date inputs
 *
 * The "احتساب طلبات الدلفري التابعة للمطعم (اطلب دلفري)" toggle defaults
 * to `true` (include Talabatk Taxi orders) on each open. Admins can flip
 * it inside the modal. There is intentionally no parent prop for the
 * initial value — the orders page no longer carries that as a URL filter,
 * and the FinancialsModal owns its own independent toggle.
 */
const SendVendorStatementModal = (props) => {
    const nodeRef = useRef();

    const previewMutation = usePreviewStatement();
    const createMutation = useCreateStatement();

    /**
     * Default the date range to "last 30 days → now" if the parent doesn't
     * supply explicit bounds. The admin can edit either bound freely.
     */
    const defaultStartDate = useMemo(() => {
        if (props.initialStartDate) {
            return toDateTimeLocalValue(props.initialStartDate);
        }
        const d = new Date();
        d.setDate(d.getDate() - 30);
        return toDateTimeLocalValue(d);
    }, [props.initialStartDate]);

    const defaultEndDate = useMemo(() => {
        if (props.initialEndDate) {
            return toDateTimeLocalValue(props.initialEndDate);
        }
        return toDateTimeLocalValue(new Date());
    }, [props.initialEndDate]);

    const defaultPercentage = useMemo(() => {
        const fromVendor = parsePercentageInput(props.vendor?.order_percentage);
        return String(fromVendor ?? DEFAULT_VENDOR_PERCENTAGE);
    }, [props.vendor?.order_percentage]);

    const [startDate, setStartDate] = useState(defaultStartDate);
    const [endDate, setEndDate] = useState(defaultEndDate);
    const [percentage, setPercentage] = useState(defaultPercentage);
    // Toggle defaults to ON on every open — keep it locally scoped to
    // this modal; no parent prop to inherit from anymore.
    const [includeDeliveryType, setIncludeDeliveryType] = useState(true);
    const [preview, setPreview] = useState(null);
    const [previewError, setPreviewError] = useState(null);

    // Reset form when the modal opens against a different vendor / dates.
    useEffect(() => {
        if (!props.show) {
            return;
        }
        setStartDate(defaultStartDate);
        setEndDate(defaultEndDate);
        setPercentage(defaultPercentage);
        setIncludeDeliveryType(true);
        setPreview(null);
        setPreviewError(null);
    }, [props.show, defaultStartDate, defaultEndDate, defaultPercentage]);

    /**
     * Refetch the preview whenever the inputs settle. We debounce lightly
     * so typing in the percentage box doesn't fire on every keystroke.
     */
    useEffect(() => {
        if (!props.show || !props.vendor?.id) {
            return undefined;
        }
        const parsedPct = parsePercentageInput(percentage);
        if (parsedPct === null || !startDate || !endDate) {
            setPreview(null);
            return undefined;
        }

        const timer = setTimeout(() => {
            previewMutation.mutate(
                {
                    audience: "vendor",
                    vendorId: props.vendor.id,
                    startDate: new Date(startDate).toISOString(),
                    endDate: new Date(endDate).toISOString(),
                    percentage: parsedPct,
                    includeDeliveryType,
                },
                {
                    onSuccess: (data) => {
                        setPreview(data);
                        setPreviewError(null);
                    },
                    onError: (err) => {
                        setPreview(null);
                        setPreviewError(
                            err?.response?.data?.message || err?.message || "تعذر جلب المعاينة",
                        );
                    },
                },
            );
        }, 350);

        return () => clearTimeout(timer);
        // previewMutation is intentionally omitted: react-query returns a
        // stable `.mutate` reference, and including the whole mutation
        // object would re-fire the effect on every render.
    }, [props.show, props.vendor?.id, startDate, endDate, percentage, includeDeliveryType]);

    const handleConfirm = async () => {
        const parsedPct = parsePercentageInput(percentage);
        if (parsedPct === null) {
            props.showMessage?.("error", "نسبة غير صالحة", "النسبة يجب أن تكون بين 0 و 100");
            return;
        }
        if (!preview || preview.ordersCount === 0) {
            props.showMessage?.(
                "error",
                "لا يوجد طلبات",
                "لا يوجد طلبات في الفترة المختارة لإرسال كشف عنها",
            );
            return;
        }

        try {
            const data = await createMutation.mutateAsync({
                audience: "vendor",
                vendorId: props.vendor.id,
                startDate: new Date(startDate).toISOString(),
                endDate: new Date(endDate).toISOString(),
                percentage: parsedPct,
                includeDeliveryType,
            });
            const sendOk = data?.statement?.whatsapp_send_status === "sent";
            props.showMessage?.(
                sendOk ? "success" : "warn",
                sendOk ? "تم الإرسال" : "تم الإنشاء",
                sendOk
                    ? "تم إرسال كشف الحساب على الواتساب وأرشفة الطلبات"
                    : "تم إنشاء الكشف وأرشفة الطلبات، لكن فشل إرسال الواتساب — استخدم زر إعادة الإرسال",
            );
            props.close();
        } catch (err) {
            props.showMessage?.(
                "error",
                "تعذر الإرسال",
                err?.response?.data?.message || err?.message || "حدث خطأ غير متوقع",
            );
        }
    };

    const isLoading = previewMutation.isPending || createMutation.isPending;
    const canConfirm =
        Boolean(preview) && preview.ordersCount > 0 && !createMutation.isPending && !isLoading;

    return (
        <div className={`model ${props.show ? "model-show" : ""}`} onClick={props.close}>
            <CSSTransition
                mountOnEnter
                unmountOnExit
                nodeRef={nodeRef}
                in={props.show}
                timeout={400}
                classNames="show"
            >
                <div className="addItem" ref={nodeRef} onClick={(e) => e.stopPropagation()}>
                    {isLoading ? (
                        <div className="loading-spinner center">
                            <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                        </div>
                    ) : null}
                    <div className="head center">
                        <h5>إرسال كشف حساب</h5>
                        <FontAwesomeIcon icon={faClose} onClick={props.close} />
                    </div>

                    <Form
                        className="form"
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleConfirm();
                        }}
                    >
                        <Form.Group className="mb-3">
                            <Form.Label>
                                المطعم<span>*</span>
                            </Form.Label>
                            <Form.Control type="text" value={props.vendor?.name ?? ""} disabled />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>
                                من<span>*</span>
                            </Form.Label>
                            <Form.Control
                                type="datetime-local"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>
                                إلى<span>*</span>
                            </Form.Label>
                            <Form.Control
                                type="datetime-local"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>
                                نسبة العمولة %<span>*</span>
                            </Form.Label>
                            <Form.Control
                                type="number"
                                min={0}
                                max={100}
                                step={0.01}
                                value={percentage}
                                onChange={(e) => setPercentage(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>
                                إحتساب طلبات الدلفري التابعة للمطعم (اطلب دلفري)
                                <span>*</span>
                            </Form.Label>
                            <Form.Select
                                value={includeDeliveryType ? "true" : "false"}
                                onChange={(e) => setIncludeDeliveryType(e.target.value === "true")}
                            >
                                <option value="false">لا</option>
                                <option value="true">نعم</option>
                            </Form.Select>
                        </Form.Group>

                        <div className="stats-container2" style={{ marginBottom: "20px" }}>
                            <div className="stat-box">
                                <h4>عدد الطلبات</h4>
                                <p>{formatStatNumber(preview?.ordersCount ?? 0)}</p>
                            </div>
                            <div className="stat-box">
                                <h4>إجمالي المبيعات</h4>
                                <p>{formatStatNumber(preview?.subtotal ?? 0)}</p>
                            </div>
                            <div className="stat-box">
                                <h4>عمولة التطبيق</h4>
                                <p>{formatStatNumber(preview?.commission ?? 0)}</p>
                            </div>
                            <div className="stat-box">
                                <h4>الصافي المستحق</h4>
                                <p>{formatStatNumber(preview?.netAmount ?? 0)}</p>
                            </div>
                        </div>

                        {previewError ? (
                            <div style={{ color: "red", marginBottom: "12px" }}>{previewError}</div>
                        ) : null}

                        {preview?.vendorPhone ? (
                            <div style={{ marginBottom: "12px" }}>
                                <strong>سيتم الإرسال على:</strong> {preview.vendorPhone}
                            </div>
                        ) : null}

                        {preview?.whatsappMessage ? (
                            <Form.Group className="mb-3">
                                <Form.Label>نص رسالة الواتساب</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={9}
                                    value={preview.whatsappMessage}
                                    readOnly
                                />
                            </Form.Group>
                        ) : null}

                        <div className="buttons">
                            <button className="cancel" onClick={props.close} type="button">
                                إلغاء
                            </button>
                            <button
                                className="button"
                                type="submit"
                                disabled={!canConfirm}
                                style={{
                                    opacity: canConfirm ? 1 : 0.6,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                }}
                            >
                                <FontAwesomeIcon icon={faFileInvoiceDollar} />
                                إرسال كشف الحساب
                            </button>
                        </div>
                    </Form>
                </div>
            </CSSTransition>
        </div>
    );
};

/**
 * Convert a Date / ISO string into the value an <input type="datetime-local">
 * expects: "YYYY-MM-DDTHH:mm" in the local timezone.
 */
function toDateTimeLocalValue(value) {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) {
        return "";
    }
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default SendVendorStatementModal;
