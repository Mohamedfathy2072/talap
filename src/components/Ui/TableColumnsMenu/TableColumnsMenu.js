import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTableColumns, faArrowUp, faArrowDown } from "@fortawesome/free-solid-svg-icons";

/**
 * Dropdown for hiding/showing and reordering table columns.
 * Pinned columns are excluded from the menu (locked at their declared position).
 */
const TableColumnsMenu = ({ orderedColumns, hiddenSet, toggleColumn, moveColumn, reset }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen]);

    const movableColumns = orderedColumns.filter((col) => !col.pinned);

    return (
        <div ref={containerRef} style={{ position: "relative" }}>
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                style={{ backgroundColor: "#0f7f3d", color: "#fff" }}
                title="إعدادات الأعمدة"
            >
                <FontAwesomeIcon icon={faTableColumns} /> الأعمدة
            </button>
            {isOpen && (
                <div
                    style={{
                        position: "absolute",
                        top: "calc(100% + 6px)",
                        insetInlineEnd: 0,
                        zIndex: 1000,
                        background: "#fff",
                        border: "1px solid #ddd",
                        borderRadius: 6,
                        boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                        padding: 8,
                        minWidth: 240,
                        maxHeight: 360,
                        overflowY: "auto",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "4px 6px 8px",
                            borderBottom: "1px solid #eee",
                            marginBottom: 6,
                        }}
                    >
                        <strong style={{ fontSize: 14 }}>الأعمدة</strong>
                        <button
                            type="button"
                            onClick={reset}
                            style={{
                                background: "transparent",
                                color: "#0f7f3d",
                                fontSize: 12,
                                padding: 0,
                            }}
                        >
                            إعادة التعيين
                        </button>
                    </div>
                    {movableColumns.map((col, index) => {
                        const isVisible = !hiddenSet.has(col.id);
                        const isFirst = index === 0;
                        const isLast = index === movableColumns.length - 1;
                        return (
                            <div
                                key={col.id}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 8,
                                    padding: "4px 6px",
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={isVisible}
                                    onChange={() => toggleColumn(col.id)}
                                    id={`tablecol-${col.id}`}
                                />
                                <label
                                    htmlFor={`tablecol-${col.id}`}
                                    style={{
                                        flex: 1,
                                        margin: 0,
                                        cursor: "pointer",
                                        fontSize: 13,
                                    }}
                                >
                                    {col.label}
                                </label>
                                <button
                                    type="button"
                                    onClick={() => moveColumn(col.id, "up")}
                                    disabled={isFirst}
                                    title="تحريك للأعلى"
                                    style={{
                                        background: "transparent",
                                        padding: "2px 6px",
                                        opacity: isFirst ? 0.3 : 1,
                                        cursor: isFirst ? "not-allowed" : "pointer",
                                    }}
                                >
                                    <FontAwesomeIcon icon={faArrowUp} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => moveColumn(col.id, "down")}
                                    disabled={isLast}
                                    title="تحريك للأسفل"
                                    style={{
                                        background: "transparent",
                                        padding: "2px 6px",
                                        opacity: isLast ? 0.3 : 1,
                                        cursor: isLast ? "not-allowed" : "pointer",
                                    }}
                                >
                                    <FontAwesomeIcon icon={faArrowDown} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default TableColumnsMenu;
