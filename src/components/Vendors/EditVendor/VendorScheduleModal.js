import { useRef, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import { useUpdateVendorsSchedule } from "hooks/useVendors";
import { faClose, faTrash, faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Ring } from "@uiball/loaders";
import { Toast } from "primereact/toast";

const DAYS = [
    { key: "sunday", label: "الأحد" },
    { key: "monday", label: "الإثنين" },
    { key: "tuesday", label: "الثلاثاء" },
    { key: "wednesday", label: "الأربعاء" },
    { key: "thursday", label: "الخميس" },
    { key: "friday", label: "الجمعة" },
    { key: "saturday", label: "السبت" },
];

export default function VendorScheduleModal({ show, onClose, vendorIds }) {
    const [schedule, setSchedule] = useState({});
    const updateVendorsScheduleMutation = useUpdateVendorsSchedule();
    const toast = useRef(null);

    const toggleDayClosed = (day) => {
        setSchedule((prev) => ({
            ...prev,
            [day]: {
                ...prev[day],
                isClosed: !prev[day]?.isClosed,
                remove: false,
            },
        }));
    };

    const handleTimeChange = (day, field, value) => {
        setSchedule((prev) => ({
            ...prev,
            [day]: {
                ...prev[day],
                [field]: value,
                isClosed: false,
                remove: false,
            },
        }));
    };

    /** Mark a day for removal across all selected vendors */
    const removeDay = (day) => {
        setSchedule((prev) => ({
            ...prev,
            [day]: { remove: true },
        }));
    };

    /** Re-add a removed day with empty times */
    const addDay = (day) => {
        setSchedule((prev) => ({
            ...prev,
            [day]: { openTime: "", closeTime: "", isClosed: false, remove: false },
        }));
    };

    const submit = async () => {
        try {
            await updateVendorsScheduleMutation.mutateAsync({
                vendorIds,
                schedule,
            });
        } catch (err) {
            toast.current?.show({
                severity: "error",
                summary: "خطأ",
                detail: err.message,
                life: 4000,
            });
        }
    };

    return (
        <Modal show={show} onHide={onClose} size="lg">
            <Modal.Header style={{ display: "flex", justifyContent: "space-between" }}>
                <Modal.Title>تحديد أيام ومواعيد العمل</Modal.Title>
                <FontAwesomeIcon icon={faClose} onClick={onClose} size="lg" cursor="pointer" />
            </Modal.Header>
            {updateVendorsScheduleMutation.isPending ? (
                <div className="loading-spinner center">
                    <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                </div>
            ) : null}
            <Toast style={{ direction: "rtl" }} ref={toast} position="top-left" />
            <Modal.Body style={{ padding: "12px 16px" }}>
                {DAYS.map((day, idx) => {
                    const entry = schedule[day.key];
                    const isRemoved = entry?.remove;
                    return (
                        <div
                            key={day.key}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                minHeight: "56px",
                                padding: "8px 12px",
                                borderRadius: "8px",
                                marginBottom: "6px",
                                backgroundColor: idx % 2 === 0 ? "#f8f9fa" : "#ffffff",
                                border: "1px solid #e9ecef",
                                gap: "12px",
                            }}
                        >
                            <strong
                                style={{
                                    minWidth: "72px",
                                    maxWidth: "72px",
                                    fontSize: "0.95rem",
                                    color: "#212529",
                                }}
                            >
                                {day.label}
                            </strong>

                            <div
                                style={{
                                    width: "1px",
                                    alignSelf: "stretch",
                                    backgroundColor: "#dee2e6",
                                    flexShrink: 0,
                                }}
                            />
                            {isRemoved ? (
                                <>
                                    <span
                                        className="text-muted"
                                        style={{
                                            flex: 1,
                                            fontStyle: "italic",
                                            fontSize: "0.875rem",
                                            paddingRight: "4px",
                                        }}
                                    >
                                        سيتم إزالة الأوقات
                                    </span>
                                    <Button
                                        variant="outline-success"
                                        size="sm"
                                        onClick={() => addDay(day.key)}
                                        title="تعيين أوقات"
                                        style={{ flexShrink: 0 }}
                                    >
                                        <FontAwesomeIcon icon={faPlus} className="me-1" /> تعيين
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <input
                                        className="form-control"
                                        style={{
                                            width: "130px",
                                            minWidth: "130px",
                                            direction: "ltr",
                                            unicodeBidi: "plaintext",
                                            textAlign: "center",
                                            opacity: entry?.isClosed ? 0.45 : 1,
                                        }}
                                        lang="en-GB"
                                        type="time"
                                        disabled={entry?.isClosed}
                                        value={entry?.openTime || ""}
                                        onChange={(e) =>
                                            handleTimeChange(day.key, "openTime", e.target.value)
                                        }
                                    />

                                    <span
                                        style={{
                                            flexShrink: 0,
                                            color: "#6c757d",
                                            fontSize: "0.875rem",
                                        }}
                                    >
                                        إلى
                                    </span>

                                    <input
                                        type="time"
                                        className="form-control"
                                        style={{
                                            width: "130px",
                                            minWidth: "130px",
                                            direction: "ltr",
                                            unicodeBidi: "plaintext",
                                            textAlign: "center",
                                            opacity: entry?.isClosed ? 0.45 : 1,
                                        }}
                                        lang="en-GB"
                                        disabled={entry?.isClosed}
                                        value={entry?.closeTime || ""}
                                        onChange={(e) =>
                                            handleTimeChange(day.key, "closeTime", e.target.value)
                                        }
                                    />

                                    <label
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "6px",
                                            flexShrink: 0,
                                            marginBottom: 0,
                                            cursor: "pointer",
                                            userSelect: "none",
                                            fontSize: "0.875rem",
                                            color: entry?.isClosed ? "#0f7f3d" : "#6c757d",
                                            fontWeight: entry?.isClosed ? 600 : 400,
                                        }}
                                    >
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            style={{ marginTop: 0, cursor: "pointer" }}
                                            checked={entry?.isClosed || false}
                                            onChange={() => toggleDayClosed(day.key)}
                                        />
                                        مغلق
                                    </label>
                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={() => removeDay(day.key)}
                                        title="إزالة الأوقات"
                                        style={{ flexShrink: 0, marginRight: "auto" }}
                                    >
                                        <FontAwesomeIcon icon={faTrash} />
                                    </Button>
                                </>
                            )}
                        </div>
                    );
                })}
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onClose}>
                    إلغاء
                </Button>
                <Button variant="success" onClick={submit}>
                    حفظ
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
