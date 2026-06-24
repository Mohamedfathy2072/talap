import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose, faLock } from "@fortawesome/free-solid-svg-icons";
import { Form } from "react-bootstrap";
import { CSSTransition } from "react-transition-group";
import { Ring } from "@uiball/loaders";
import Select from "react-select";

import PercentageSummaryCard from "components/Ui/PercentageSummaryCard/PercentageSummaryCard";
import { useGetVendorsDropdown, vendorDropdownKeys } from "hooks/useVendors";
import { useGetUsersDropdown, userDropdownKeys } from "hooks/useUser";
import { getAllOrders } from "services/order";
import { updateVendorOrderPercentage } from "services/vendors";
import { updateDeliveryShippingPercentage, verifyAdminPassword } from "services/user";
import { getBaselinePercentage, formatStatNumber, parsePercentageInput } from "utils/percentage";

/**
 * Super-admin-only "الملخص المالي" modal. Audience-aware — one component,
 * two configurations (vendor / delivery).
 *
 * ── Why all the filters are inside ─────────────────────────────────────
 * The accounting workflow is "go through every driver and check what
 * they're owed." With filters only on the page, that meant: pick a
 * driver → enter password → close → pick next driver → re-enter
 * password → close, etc. Every driver = one password.
 *
 * Now the password unlocks the modal for the whole session. All the
 * orders-page / delivery-orders-page filters live inside, so the admin
 * can switch vendor / delivery / dates / status / city / etc. as many
 * times as they want without re-prompting. Closing the modal still
 * resets everything (state is component-local) so reopening triggers a
 * fresh prompt.
 *
 * ── Audience differences ──────────────────────────────────────────────
 *   audience="vendor"
 *     • Entity selector: vendor dropdown
 *     • Filters: vendor / delivery / city / status / dates / search /
 *       deletedForVendor / hasVendorStatement
 *     • Percentage source: vendor.order_percentage; basis = sum of
 *       subtotals; save calls updateVendorOrderPercentage.
 *
 *   audience="delivery"
 *     • Entity selector: delivery user dropdown
 *     • Filters: vendor / delivery / city / status / dates / search /
 *       deletedForDelivery
 *     • Percentage source: delivery.shipping_percentage; basis = sum of
 *       shipping; save calls updateDeliveryShippingPercentage.
 *
 * Data flow: the modal owns its data. It fires getAllOrders with the
 * current internal filter state + `size: 1` so the response only carries
 * the aggregates we care about. The orders / delivery-orders pages
 * stay untouched.
 *
 * Props:
 * - show, close — standard modal lifecycle
 * - audience — "vendor" | "delivery"
 * - initialFilters — { vendorId, deliveryId, cityId, status, startDate,
 *     endDate, search, deletedForVendor, deletedForDelivery,
 *     hasVendorStatement } — initial values for the modal's filter state.
 *     Typically built from the parent page's URL searchParams so opening
 *     pre-fills with whatever the admin was looking at. Anything missing
 *     defaults to empty / no filter.
 * - showMessage(severity, head, body) — parent toast helper.
 */
const FinancialsModal = (props) => {
    const audience = props.audience === "delivery" ? "delivery" : "vendor";
    const config = AUDIENCE_CONFIG[audience];

    const nodeRef = useRef();
    const queryClient = useQueryClient();
    const adminInfo = useSelector((state) => state.auth.userData);

    // ── Stage 1: password gate ─────────────────────────────────────────
    const [unlocked, setUnlocked] = useState(false);
    const [password, setPassword] = useState("");
    const [verifying, setVerifying] = useState(false);
    const [passwordError, setPasswordError] = useState(null);

    // ── Filter state (local) ───────────────────────────────────────────
    // Each maps 1:1 to the corresponding orders-page URL searchParam.
    // Initialized from `initialFilters` so opening pre-fills with the
    // admin's current page context. Empty string means "no filter."
    const initial = props.initialFilters || {};
    const [vendorId, setVendorId] = useState(initial.vendorId || "");
    const [deliveryId, setDeliveryId] = useState(initial.deliveryId || "");
    const [cityId, setCityId] = useState(initial.cityId || "");
    const [status, setStatus] = useState(initial.status || "");
    const [startDate, setStartDate] = useState(initial.startDate || "");
    const [endDate, setEndDate] = useState(initial.endDate || "");
    const [search, setSearch] = useState(initial.search || "");
    const [deletedForVendor, setDeletedForVendor] = useState(initial.deletedForVendor || "");
    const [deletedForDelivery, setDeletedForDelivery] = useState(initial.deletedForDelivery || "");
    const [hasVendorStatement, setHasVendorStatement] = useState(initial.hasVendorStatement || "");
    const [includeDeliveryType, setIncludeDeliveryType] = useState(true);

    // ── Dropdown sources ───────────────────────────────────────────────
    // City scoping: super-admin can pick any city; non-super admins are
    // pinned to their own city for both the orders fetch and the
    // dropdown population (matches the orders-page logic).
    const resolvedCityId = adminInfo?.super_admin ? cityId || undefined : adminInfo?.cityId;
    const { vendors } = useGetVendorsDropdown({ cityId: resolvedCityId });
    const { users: deliveryUsers } = useGetUsersDropdown({
        role: "delivery",
        cityId: resolvedCityId,
    });
    const cities = useSelector((state) => state.city.cities);

    const vendorOptions = useMemo(
        () => (vendors || []).map((v) => ({ value: v.id, label: v.name })),
        [vendors],
    );

    // ── Selected entity for the percentage card ────────────────────────
    // Vendor audience: vendor row from the dropdown that matches the
    // current vendorId filter. Delivery audience: same with deliveryId.
    const selectedVendor = vendors?.find((v) => String(v.id) === String(vendorId));
    const selectedDelivery = deliveryUsers?.find((u) => String(u.id) === String(deliveryId));
    const selectedEntity = audience === "vendor" ? selectedVendor : selectedDelivery;

    // ── Totals + percentage state ──────────────────────────────────────
    const [totals, setTotals] = useState({ count: 0, total: 0, shipping: 0 });
    const [totalsLoading, setTotalsLoading] = useState(false);

    const persistedFromEntity = parsePercentageInput(selectedEntity?.[config.percentageField]);
    const [persistedPercentage, setPersistedPercentage] = useState(persistedFromEntity);
    const [percentage, setPercentage] = useState(
        String(getBaselinePercentage(persistedFromEntity, audience)),
    );
    const [savingPercentage, setSavingPercentage] = useState(false);

    // Re-sync the percentage state when the selected entity changes.
    useEffect(() => {
        if (!unlocked) {
            return;
        }
        setPersistedPercentage(persistedFromEntity);
        setPercentage(String(getBaselinePercentage(persistedFromEntity, audience)));
    }, [unlocked, selectedEntity?.id, persistedFromEntity, audience]);

    // Keep the latest initialFilters in a ref so the reset effect can
    // re-inherit them without putting the props object in the dep list
    // (which would refire the effect on every parent render).
    const initialRef = useRef(initial);
    useEffect(() => {
        initialRef.current = initial;
    });

    // Full reset on close — guarantees that reopening re-prompts for
    // password and re-inherits initialFilters from the parent.
    useEffect(() => {
        if (props.show) {
            return;
        }
        const i = initialRef.current || {};
        setUnlocked(false);
        setPassword("");
        setPasswordError(null);
        setVerifying(false);
        setVendorId(i.vendorId || "");
        setDeliveryId(i.deliveryId || "");
        setCityId(i.cityId || "");
        setStatus(i.status || "");
        setStartDate(i.startDate || "");
        setEndDate(i.endDate || "");
        setSearch(i.search || "");
        setDeletedForVendor(i.deletedForVendor || "");
        setDeletedForDelivery(i.deletedForDelivery || "");
        setHasVendorStatement(i.hasVendorStatement || "");
        setIncludeDeliveryType(true);
        setTotals({ count: 0, total: 0, shipping: 0 });
        setTotalsLoading(false);
    }, [props.show]);

    // showMessage ref to keep it out of the fetch effect's deps (parent
    // recreates it every render — putting it in deps would refire on
    // every parent render).
    const showMessageRef = useRef(props.showMessage);
    useEffect(() => {
        showMessageRef.current = props.showMessage;
    });

    // ── Totals fetch ───────────────────────────────────────────────────
    // Refetches on every filter change (after unlock). size=1 keeps the
    // payload tiny — we only read the aggregate fields.
    useEffect(() => {
        if (!unlocked) {
            return undefined;
        }
        let cancelled = false;
        setTotalsLoading(true);

        const params = {
            page: 1,
            size: 1,
            includeDeliveryType: includeDeliveryType ? "true" : "false",
        };
        if (vendorId) params.vendorId = vendorId;
        if (deliveryId) params.deliveryId = deliveryId;
        if (resolvedCityId) params.cityId = resolvedCityId;
        if (status) params.status = status;
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        if (search) params.search = search;
        // Apply ONLY the audience-matching soft-delete filter. The other
        // column is a different audience's bookkeeping and has no
        // business hiding rows here. Without this guard, the delivery
        // modal silently filters out every order that ever got archived
        // in a vendor statement (because that flips `deleted_for_vendor`
        // → true) — a driver's count then drops by however many of
        // their orders happened to ride on a vendor settlement, which is
        // exactly the regression Saher hit (80 → 25 on محمد عادل).
        if (audience === "vendor") {
            if (deletedForVendor === "true") {
                params.deletedForVendor = "true";
            } else if (deletedForVendor !== "all") {
                params.deletedForVendor = "false";
            }
            if (hasVendorStatement === "true" || hasVendorStatement === "false") {
                params.hasVendorStatement = hasVendorStatement;
            }
        } else {
            if (deletedForDelivery === "true") {
                params.deletedForDelivery = "true";
            } else if (deletedForDelivery !== "all") {
                params.deletedForDelivery = "false";
            }
        }

        getAllOrders(params)
            .then((data) => {
                if (cancelled) return;
                setTotals({
                    count: Number(data?.count) || 0,
                    total: Number(data?.total) || 0,
                    shipping: Number(data?.totalShipping) || 0,
                });
            })
            .catch((err) => {
                if (cancelled) return;
                showMessageRef.current?.(
                    "error",
                    "تعذر تحميل الملخص",
                    err?.response?.data?.message || err?.message || "حدث خطأ غير متوقع",
                );
            })
            .finally(() => {
                if (!cancelled) setTotalsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [
        unlocked,
        vendorId,
        deliveryId,
        resolvedCityId,
        status,
        startDate,
        endDate,
        search,
        deletedForVendor,
        deletedForDelivery,
        hasVendorStatement,
        includeDeliveryType,
    ]);

    // ── Derived percentage values ──────────────────────────────────────
    const currentPercentage = parsePercentageInput(percentage);
    const percentageBase = Number(totals[config.basisField] || 0);
    const percentageAmount = (percentageBase * (currentPercentage ?? 0)) / 100;
    const percentageBaseline = getBaselinePercentage(persistedPercentage, audience);
    const isPercentageDirty =
        currentPercentage !== null && currentPercentage !== percentageBaseline;
    const canPersistPercentage =
        Boolean(selectedEntity?.id) &&
        currentPercentage !== null &&
        (persistedPercentage === null || isPercentageDirty);
    const percentageHint = !selectedEntity?.id
        ? config.emptyHint
        : currentPercentage === null
          ? "أدخل نسبة صالحة بين 0 و100 للحفظ."
          : persistedPercentage !== null && !isPercentageDirty
            ? "هذه القيمة مطابقة للمحفوظ حالياً. عدّلها إذا أردت حفظ قيمة جديدة."
            : "التعديل يعمل فوراً في هذه الشاشة فقط، ولن يُحفظ إلا بعد الضغط على زر الحفظ.";

    // ── Handlers ───────────────────────────────────────────────────────
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (!password) {
            setPasswordError("الرجاء إدخال كلمة المرور");
            return;
        }
        setVerifying(true);
        setPasswordError(null);
        try {
            await verifyAdminPassword(password);
            setPassword("");
            setUnlocked(true);
        } catch (err) {
            const msg = err?.response?.data?.message || "كلمة المرور غير صحيحة";
            setPasswordError(msg);
            props.showMessage?.("error", "تعذر الدخول", msg);
        } finally {
            setVerifying(false);
        }
    };

    const handlePercentageChange = (event) => {
        const nextValue = event.target.value;
        if (nextValue === "") {
            setPercentage("");
            return;
        }
        const normalizedValue = parsePercentageInput(nextValue);
        if (normalizedValue === null) {
            return;
        }
        setPercentage(String(normalizedValue));
    };

    const resetPercentage = () => {
        setPercentage(String(getBaselinePercentage(persistedPercentage, audience)));
    };

    const persistPercentage = async () => {
        if (!selectedEntity?.id || currentPercentage === null) {
            return;
        }
        setSavingPercentage(true);
        try {
            const response = await config.saveAction(selectedEntity.id, currentPercentage);
            const nextPersistedPercentage = parsePercentageInput(
                response[config.percentageField] ?? currentPercentage,
            );
            setPersistedPercentage(nextPersistedPercentage);
            setPercentage(String(getBaselinePercentage(nextPersistedPercentage, audience)));
            await queryClient.invalidateQueries({ queryKey: config.invalidateKey });
            props.showMessage?.("success", "تم الحفظ", config.saveSuccessMsg);
        } catch (err) {
            props.showMessage?.(
                "error",
                "تعذر الحفظ",
                err.response?.data?.message || config.saveErrorMsg,
            );
        } finally {
            setSavingPercentage(false);
        }
    };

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
                <div
                    className="addItem"
                    ref={nodeRef}
                    onClick={(e) => e.stopPropagation()}
                    style={{ width: "920px", maxWidth: "95vw" }}
                >
                    {verifying || totalsLoading || savingPercentage ? (
                        <div className="loading-spinner center">
                            <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                        </div>
                    ) : null}
                    <div className="head center">
                        <h5>الملخص المالي</h5>
                        <FontAwesomeIcon icon={faClose} onClick={props.close} />
                    </div>

                    {!unlocked ? (
                        // ── Stage 1: password gate ─────────────────────────
                        <Form className="form" onSubmit={handlePasswordSubmit}>
                            <p style={{ color: "#6c757d", marginBottom: "16px" }}>
                                هذه البيانات محمية. الرجاء إدخال كلمة المرور للمتابعة.
                            </p>
                            <Form.Group className="mb-3">
                                <Form.Label>
                                    كلمة المرور<span>*</span>
                                </Form.Label>
                                <Form.Control
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoFocus
                                    disabled={verifying}
                                />
                            </Form.Group>

                            {passwordError ? (
                                <div style={{ color: "red", marginBottom: "12px" }}>
                                    {passwordError}
                                </div>
                            ) : null}

                            <div className="buttons">
                                <button className="cancel" type="button" onClick={props.close}>
                                    إلغاء
                                </button>
                                <button
                                    className="button"
                                    type="submit"
                                    disabled={verifying}
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "6px",
                                    }}
                                >
                                    <FontAwesomeIcon icon={faLock} />
                                    دخول
                                </button>
                            </div>
                        </Form>
                    ) : (
                        // ── Stage 2: financials ─────────────────────────────
                        <Form
                            className="form"
                            onSubmit={(e) => {
                                e.preventDefault();
                            }}
                        >
                            {/* ─── Filters ───────────────────────────────── */}
                            <div
                                className="row row-cols-2 row-cols-md-3"
                                style={{ marginBottom: "16px" }}
                            >
                                <div className="col mb-3">
                                    <Form.Label>المطعم</Form.Label>
                                    <Select
                                        options={[{ value: "", label: "الكل" }, ...vendorOptions]}
                                        placeholder="اختر المطعم"
                                        value={
                                            vendorOptions.find(
                                                (v) => String(v.value) === String(vendorId),
                                            ) || { value: "", label: "الكل" }
                                        }
                                        isSearchable
                                        onChange={(selected) => {
                                            setVendorId(
                                                !selected || selected.value === ""
                                                    ? ""
                                                    : String(selected.value),
                                            );
                                        }}
                                    />
                                </div>
                                <div className="col mb-3">
                                    <Form.Label>الديلفري</Form.Label>
                                    <Form.Select
                                        value={deliveryId}
                                        onChange={(e) => setDeliveryId(e.target.value)}
                                    >
                                        <option value="">الكل</option>
                                        {deliveryUsers?.map((u) => (
                                            <option key={u.id} value={u.id}>
                                                {u.name}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </div>
                                {adminInfo?.super_admin ? (
                                    <div className="col mb-3">
                                        <Form.Label>المدينة</Form.Label>
                                        <Form.Select
                                            value={cityId}
                                            onChange={(e) => setCityId(e.target.value)}
                                        >
                                            <option value="">الكل</option>
                                            {cities?.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </Form.Select>
                                    </div>
                                ) : null}
                                <div className="col mb-3">
                                    <Form.Label>الحالة</Form.Label>
                                    <Form.Select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                    >
                                        <option value="">الكل</option>
                                        {ORDER_STATUSES.map((s) => (
                                            <option key={s.en} value={s.en}>
                                                {s.ar}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </div>
                                <div className="col mb-3">
                                    <Form.Label>من</Form.Label>
                                    <Form.Control
                                        type="datetime-local"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                    />
                                </div>
                                <div className="col mb-3">
                                    <Form.Label>إلى</Form.Label>
                                    <Form.Control
                                        type="datetime-local"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                    />
                                </div>
                                <div className="col mb-3">
                                    <Form.Label>البحث بالاسم</Form.Label>
                                    <Form.Control
                                        type="search"
                                        placeholder=""
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>
                                {audience === "vendor" ? (
                                    <>
                                        <div className="col mb-3">
                                            <Form.Label>الطلبات المحذوفة</Form.Label>
                                            <Form.Select
                                                value={deletedForVendor}
                                                onChange={(e) =>
                                                    setDeletedForVendor(e.target.value)
                                                }
                                            >
                                                <option value="">إخفاء المحذوفة</option>
                                                <option value="all">
                                                    عرض الطلبات المحذوفة ايضا
                                                </option>
                                                <option value="true">
                                                    عرض الطلبات المحذوفة فقط
                                                </option>
                                            </Form.Select>
                                        </div>
                                        <div className="col mb-3">
                                            <Form.Label>كشف الحساب</Form.Label>
                                            <Form.Select
                                                value={hasVendorStatement}
                                                onChange={(e) =>
                                                    setHasVendorStatement(e.target.value)
                                                }
                                            >
                                                <option value="">الكل</option>
                                                <option value="false">بدون كشف فقط</option>
                                                <option value="true">المرسل عليها كشف فقط</option>
                                            </Form.Select>
                                        </div>
                                    </>
                                ) : (
                                    <div className="col mb-3">
                                        <Form.Label>الطلبات المحذوفة</Form.Label>
                                        <Form.Select
                                            value={deletedForDelivery}
                                            onChange={(e) => setDeletedForDelivery(e.target.value)}
                                        >
                                            <option value="">إخفاء المحذوفة</option>
                                            <option value="all">عرض الطلبات المحذوفة ايضا</option>
                                            <option value="true">عرض الطلبات المحذوفة فقط</option>
                                        </Form.Select>
                                    </div>
                                )}
                                <div className="col mb-3">
                                    <Form.Label>إحتساب طلبات الدلفري (اطلب دلفري)</Form.Label>
                                    <Form.Select
                                        value={includeDeliveryType ? "true" : "false"}
                                        onChange={(e) =>
                                            setIncludeDeliveryType(e.target.value === "true")
                                        }
                                    >
                                        <option value="true">نعم</option>
                                        <option value="false">لا</option>
                                    </Form.Select>
                                </div>
                            </div>

                            {/* ─── Totals ────────────────────────────────── */}
                            <div className="stats-container2" style={{ marginBottom: "20px" }}>
                                <div className="stat-box">
                                    <h4>عدد الطلبات</h4>
                                    <p>{formatStatNumber(totals.count)}</p>
                                </div>
                                <div className="stat-box">
                                    <h4>الإجمالي</h4>
                                    <p>{formatStatNumber(totals.total)}</p>
                                </div>
                                <div className="stat-box">
                                    <h4>إجمالي الشحن</h4>
                                    <p>{formatStatNumber(totals.shipping)}</p>
                                </div>
                            </div>

                            {/* ─── Percentage card ──────────────────────── */}
                            <div className="percentage-panel-row" style={{ marginTop: "10px" }}>
                                <PercentageSummaryCard
                                    title={config.percentageTitle}
                                    contextName={selectedEntity?.name}
                                    savedPercentage={persistedPercentage}
                                    currentValue={percentage}
                                    onChange={handlePercentageChange}
                                    onReset={resetPercentage}
                                    onPersist={persistPercentage}
                                    isSaving={savingPercentage}
                                    canPersist={canPersistPercentage}
                                    saveLabel={config.saveLabel}
                                    emptySelectionHint={config.emptyHint}
                                    basisLabel={config.basisLabel}
                                    basisValue={percentageBase}
                                    resultValue={percentageAmount}
                                    isDirty={isPercentageDirty}
                                    inputId={`financials-${audience}-percentage`}
                                    hintText={percentageHint}
                                />
                            </div>

                            <div className="buttons" style={{ marginTop: "20px" }}>
                                <button className="cancel" type="button" onClick={props.close}>
                                    إغلاق
                                </button>
                            </div>
                        </Form>
                    )}
                </div>
            </CSSTransition>
        </div>
    );
};

/**
 * Order statuses — mirrors the array in components/Order/Order.js so the
 * status dropdown inside this modal stays in sync with the orders page's.
 */
const ORDER_STATUSES = [
    { en: "not started", ar: "لم يبدأ" },
    { en: "started", ar: "تم البدء" },
    { en: "preparing", ar: "قيد التحضير" },
    { en: "finished", ar: "انتهى التحضير" },
    { en: "in the way", ar: "في الطريق" },
    { en: "complete", ar: "اكتمل" },
    { en: "cancel", ar: "مرفوض" },
    { en: "deleted", ar: "تم المسح" },
];

/**
 * Audience-specific bindings. The modal stays generic; this table is the
 * only place that knows about per-audience labels / fields / save APIs.
 */
const AUDIENCE_CONFIG = {
    vendor: {
        percentageField: "order_percentage",
        basisField: "total",
        percentageTitle: "نسبة المطعم",
        saveLabel: "حفظ للمطعم",
        emptyHint:
            "يمكنك تعديل القيمة مؤقتاً الآن. اختر مطعماً أولاً إذا أردت حفظها كقيمة افتراضية.",
        basisLabel: "إجمالي الطلبات",
        saveAction: updateVendorOrderPercentage,
        invalidateKey: vendorDropdownKeys.all,
        saveSuccessMsg: "تم حفظ نسبة المطعم بنجاح",
        saveErrorMsg: "حدث خطأ أثناء حفظ نسبة المطعم",
    },
    delivery: {
        percentageField: "shipping_percentage",
        basisField: "shipping",
        percentageTitle: "نسبة الدلفري",
        saveLabel: "حفظ للدلفري",
        emptyHint:
            "يمكنك تعديل القيمة مؤقتاً الآن. اختر دلفري أولاً إذا أردت حفظها كقيمة افتراضية.",
        basisLabel: "إجمالي الشحن",
        saveAction: updateDeliveryShippingPercentage,
        invalidateKey: userDropdownKeys.all,
        saveSuccessMsg: "تم حفظ نسبة الدلفري بنجاح",
        saveErrorMsg: "حدث خطأ أثناء حفظ نسبة الدلفري",
    },
};

export default FinancialsModal;
