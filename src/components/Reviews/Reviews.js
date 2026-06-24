import { useRef, useState } from "react";
import { Form } from "react-bootstrap";
import { NavLink, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { Ring } from "@uiball/loaders";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faStar as faStarSolid } from "@fortawesome/free-solid-svg-icons";
import { faStar as faStarRegular } from "@fortawesome/free-regular-svg-icons";
import { Toast } from "primereact/toast";

import {
    useListAdminReviews,
    useRecomputeAllReviewAggregates,
    useSetReviewStatus,
} from "hooks/useReviews";

/**
 * Stars renderer for the table — 5 stars, filled up to `value`.
 */
const Stars = ({ value }) => {
    const filled = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
    return (
        <span aria-label={`${filled} من 5 نجوم`} style={{ color: "#f5a623" }}>
            {[1, 2, 3, 4, 5].map((i) => (
                <FontAwesomeIcon key={i} icon={i <= filled ? faStarSolid : faStarRegular} />
            ))}
        </span>
    );
};

const TARGET_TYPE_LABELS = {
    product: "منتج",
    vendor: "مطعم",
    delivery: "كابتن",
};

/**
 * Build the cell label for the "target" column. Shows the actual name
 * (vendor name / product title / driver name) instead of just "مطعم
 * #218" so the moderator can scan the queue without opening each row.
 */
const targetLabel = (review) => {
    const type = TARGET_TYPE_LABELS[review.targetType] ?? review.targetType;
    const name = review.target?.name;
    if (name) {
        if (review.targetType === "product" && review.target?.vendorName) {
            return `${type}: ${name} (${review.target.vendorName})`;
        }
        return `${type}: ${name}`;
    }
    return `${type} #${review.targetId}`;
};

const STATUS_LABELS = {
    visible: "ظاهر",
    hidden: "مخفي",
};

/**
 * Admin reviews moderation page (`/reviews`). Lists all reviews with
 * filters (status, target type, rating range, free-text search) and
 * inline hide/unhide actions per row.
 *
 * Visible to admins with `manage_reviews` permission or super_admin.
 * Vendor-role users land on `/my-reviews` instead (see MyReviews.js).
 */
const Reviews = () => {
    const adminInfo = useSelector((state) => state.auth.userData);
    const [searchParams, setSearchParams] = useSearchParams();
    const [page, setPage] = useState(1);
    const toast = useRef(null);

    const notify = (severity, detail) => {
        toast.current?.show({ severity, detail, life: 3000 });
    };

    const params = {
        page,
        limit: 20,
    };
    if (searchParams.get("status")) params.status = searchParams.get("status");
    if (searchParams.get("targetType")) params.targetType = searchParams.get("targetType");
    if (searchParams.get("minRating")) params.minRating = searchParams.get("minRating");
    if (searchParams.get("maxRating")) params.maxRating = searchParams.get("maxRating");
    if (searchParams.get("search")) params.search = searchParams.get("search");

    const { reviews, totalPages, totalCount, loading } = useListAdminReviews(params);
    const setStatusMutation = useSetReviewStatus();
    const recomputeMutation = useRecomputeAllReviewAggregates();

    const setFilter = (key, value) => {
        if (value === "" || value === null || value === undefined) {
            searchParams.delete(key);
        } else {
            searchParams.set(key, String(value));
        }
        setSearchParams(searchParams);
        setPage(1);
    };

    const toggleStatus = async (review) => {
        const next = review.status === "visible" ? "hidden" : "visible";
        try {
            await setStatusMutation.mutateAsync({ id: review.id, status: next });
            notify("success", next === "hidden" ? "تم إخفاء التقييم" : "تم إظهار التقييم");
        } catch (err) {
            notify("error", err?.response?.data?.message || "فشل تحديث الحالة");
        }
    };

    const triggerRecompute = async () => {
        if (!window.confirm("هل أنت متأكد من إعادة احتساب جميع التقييمات؟")) return;
        try {
            const data = await recomputeMutation.mutateAsync();
            notify(
                "success",
                `تم إعادة الاحتساب — ${data.vendors} مطعم، ${data.products} منتج، ${data.deliveries} كابتن`,
            );
        } catch (err) {
            notify("error", err?.response?.data?.message || "فشل إعادة الاحتساب");
        }
    };

    return (
        <div className="items">
            <Toast style={{ direction: "rtl" }} ref={toast} position="top-left" />
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "20px",
                }}
            >
                <h2 style={{ margin: 0 }}>التقييمات ({totalCount})</h2>
                {adminInfo?.super_admin ? (
                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={triggerRecompute}
                        disabled={recomputeMutation.isLoading}
                    >
                        {recomputeMutation.isLoading ? "..." : "إعادة احتساب التقييمات"}
                    </button>
                ) : null}
            </div>

            <div
                className="row row-cols-2 row-cols-md-3 filters"
                style={{ padding: "0 20px 20px", alignItems: "end" }}
            >
                <div className="col">
                    <h6>النوع</h6>
                    <Form.Select
                        value={searchParams.get("targetType") || ""}
                        onChange={(e) => setFilter("targetType", e.target.value)}
                    >
                        <option value="">الكل</option>
                        <option value="product">منتج</option>
                        <option value="vendor">مطعم</option>
                        <option value="delivery">كابتن دلفري</option>
                    </Form.Select>
                </div>

                <div className="col">
                    <h6>الحالة</h6>
                    <Form.Select
                        value={searchParams.get("status") || ""}
                        onChange={(e) => setFilter("status", e.target.value)}
                    >
                        <option value="">الكل</option>
                        <option value="visible">ظاهر</option>
                        <option value="hidden">مخفي</option>
                    </Form.Select>
                </div>

                <div className="col">
                    <h6>النجوم من / إلى</h6>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <Form.Select
                            value={searchParams.get("minRating") || ""}
                            onChange={(e) => setFilter("minRating", e.target.value)}
                        >
                            <option value="">من</option>
                            {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </Form.Select>
                        <Form.Select
                            value={searchParams.get("maxRating") || ""}
                            onChange={(e) => setFilter("maxRating", e.target.value)}
                        >
                            <option value="">إلى</option>
                            {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </Form.Select>
                    </div>
                </div>

                <div className="col">
                    <h6>بحث في التعليقات</h6>
                    <Form.Control
                        type="text"
                        placeholder="كلمة في التعليق..."
                        defaultValue={searchParams.get("search") || ""}
                        onBlur={(e) => setFilter("search", e.target.value.trim())}
                    />
                </div>
            </div>

            {loading ? (
                <div className="loadingSpinner">
                    <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                </div>
            ) : (
                <>
                    <div style={{ overflowX: "auto", padding: "0 20px" }}>
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>التاريخ</th>
                                    <th>النجوم</th>
                                    <th>الهدف</th>
                                    <th>المُقَيِّم</th>
                                    <th>التعليق</th>
                                    <th>الحالة</th>
                                    <th>الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reviews.map((r) => (
                                    <tr key={r.id}>
                                        <td>{r.id}</td>
                                        <td>{new Date(r.createdAt).toLocaleDateString("en-GB")}</td>
                                        <td>
                                            <Stars value={r.rating} />
                                        </td>
                                        <td>{targetLabel(r)}</td>
                                        <td>{r.user?.name ?? `#${r.userId}`}</td>
                                        <td
                                            style={{
                                                maxWidth: "300px",
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                            title={r.comment ?? ""}
                                        >
                                            {r.comment || "—"}
                                        </td>
                                        <td>
                                            <span
                                                style={{
                                                    color:
                                                        r.status === "hidden"
                                                            ? "#cc0000"
                                                            : "#0f7f3d",
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {STATUS_LABELS[r.status]}
                                            </span>
                                        </td>
                                        <td>
                                            <NavLink
                                                to={`/reviews/${r.id}`}
                                                className="btn btn-sm btn-outline-primary"
                                                style={{ marginLeft: "4px" }}
                                            >
                                                تفاصيل
                                            </NavLink>
                                            <button
                                                type="button"
                                                className={`btn btn-sm ${
                                                    r.status === "visible"
                                                        ? "btn-outline-danger"
                                                        : "btn-outline-success"
                                                }`}
                                                onClick={() => toggleStatus(r)}
                                                disabled={setStatusMutation.isLoading}
                                            >
                                                <FontAwesomeIcon
                                                    icon={
                                                        r.status === "visible" ? faEyeSlash : faEye
                                                    }
                                                />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {reviews.length === 0 ? (
                            <div style={{ padding: "40px", textAlign: "center", color: "#777" }}>
                                لا توجد تقييمات تطابق هذه الفلاتر
                            </div>
                        ) : null}
                    </div>

                    {totalPages > 1 ? (
                        <Stack
                            spacing={2}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                padding: "20px",
                            }}
                        >
                            <Pagination
                                count={totalPages}
                                page={page}
                                onChange={(_, p) => setPage(p)}
                                color="primary"
                            />
                        </Stack>
                    ) : null}
                </>
            )}
        </div>
    );
};

export default Reviews;
