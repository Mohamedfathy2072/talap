import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Form } from "react-bootstrap";
import { Ring } from "@uiball/loaders";
import { Toast } from "primereact/toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock } from "@fortawesome/free-solid-svg-icons";

import { verifyAdminPassword } from "services/user";

/**
 * Wraps the statements pages with a one-shot password prompt for admin
 * users. State is local + ephemeral on purpose:
 *
 * - `unlocked` lives in component state, no Redux / sessionStorage / etc.
 * - When the gated page unmounts (admin navigates anywhere else), the
 *   gate's state is gone too, so coming back triggers a fresh prompt.
 * - List page and detail page each have their own gate instance — going
 *   from /statements to /statements/:id re-prompts. Acceptable per
 *   product call: keeping gate scope per page keeps the implementation
 *   trivial and the security boundary clear.
 *
 * Vendor users skip the gate — their data is already auto-scoped to
 * their own statements server-side, and asking them to re-enter a
 * password to see their own settlements would just be friction.
 */
const ElevationGate = ({ children }) => {
    const adminInfo = useSelector((state) => state.auth.userData);
    const isVendor = adminInfo?.role === "vendor";
    const toast = useRef(null);

    const [unlocked, setUnlocked] = useState(false);
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);

    if (isVendor || unlocked) {
        return children;
    }

    const showMessage = (severity, summary, detail) => {
        toast.current?.show({ severity, summary, detail, life: 3000 });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!password) {
            setErrorMsg("الرجاء إدخال كلمة المرور");
            return;
        }
        setSubmitting(true);
        setErrorMsg(null);
        try {
            await verifyAdminPassword(password);
            setPassword("");
            setUnlocked(true);
        } catch (err) {
            const msg = err?.response?.data?.message || "كلمة المرور غير صحيحة";
            setErrorMsg(msg);
            showMessage("error", "تعذر الدخول", msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-start",
                paddingTop: "60px",
                minHeight: "60vh",
            }}
        >
            <Toast style={{ direction: "rtl" }} ref={toast} position="top-left" />

            <div
                style={{
                    background: "#fff",
                    borderRadius: "10px",
                    padding: "30px",
                    width: "100%",
                    maxWidth: "440px",
                    boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
                }}
            >
                <h4 style={{ marginBottom: "8px", color: "#0f7f3d" }}>كشوف الحسابات</h4>
                <p style={{ color: "#6c757d", marginBottom: "20px" }}>
                    هذه الصفحة محمية. الرجاء إدخال كلمة المرور للمتابعة.
                </p>

                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>
                            كلمة المرور<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Control
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoFocus
                            disabled={submitting}
                        />
                    </Form.Group>

                    {errorMsg ? (
                        <div style={{ color: "red", marginBottom: "12px" }}>{errorMsg}</div>
                    ) : null}

                    <button
                        type="submit"
                        disabled={submitting}
                        style={{
                            backgroundColor: "#0f7f3d",
                            color: "#fff",
                            width: "100%",
                            padding: "10px",
                            border: "none",
                            borderRadius: "6px",
                            opacity: submitting ? 0.6 : 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "8px",
                        }}
                    >
                        {submitting ? (
                            <Ring size={18} lineWeight={3} speed={2} color="#fff" />
                        ) : (
                            <>
                                <FontAwesomeIcon icon={faLock} />
                                دخول
                            </>
                        )}
                    </button>
                </Form>
            </div>
        </div>
    );
};

export default ElevationGate;
