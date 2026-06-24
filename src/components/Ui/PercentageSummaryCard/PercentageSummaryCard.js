import { formatStatNumber } from "utils/percentage";

const PercentageSummaryCard = ({
    title,
    contextName,
    savedPercentage,
    currentValue,
    onChange,
    onReset,
    onPersist,
    isSaving,
    canPersist,
    saveLabel,
    emptySelectionHint,
    basisLabel,
    basisValue,
    resultValue,
    isDirty,
    inputId,
    hintText,
}) => {
    const hasSavedValue = savedPercentage !== null && typeof savedPercentage !== "undefined";
    const displayPercentage =
        currentValue === "" || currentValue === null || typeof currentValue === "undefined"
            ? "--"
            : `${formatStatNumber(currentValue)}%`;
    const headline = contextName || "قيمة قابلة للتعديل";
    const supportingText = contextName ? `تُحسب مباشرة من ${basisLabel}` : emptySelectionHint;

    return (
        <div className="stat-box stat-box--percentage">
            <div className="percentage-card__header">
                <div className="percentage-card__copy">
                    <div className="percentage-card__eyebrow">{title}</div>
                    <h4>{headline}</h4>
                    <div className="percentage-card__subcopy">{supportingText}</div>
                </div>

                <div className={`percentage-card__saved ${hasSavedValue ? "" : "is-empty"}`}>
                    <span>القيمة المحفوظة</span>
                    <strong>
                        {hasSavedValue ? `${formatStatNumber(savedPercentage)}%` : "غير محفوظة"}
                    </strong>
                </div>
            </div>

            <div className="percentage-card__workspace">
                <div className="percentage-card__panel percentage-card__editor">
                    <label className="percentage-card__field-label" htmlFor={inputId}>
                        النسبة الحالية
                    </label>
                    <div className={`percentage-card__input-wrap ${isDirty ? "is-dirty" : ""}`}>
                        <input
                            id={inputId}
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={currentValue}
                            onChange={onChange}
                            className="percent-input"
                        />
                        <span className="percentage-card__suffix">%</span>
                    </div>
                    <div className={`percentage-card__state ${isDirty ? "is-dirty" : ""}`}>
                        {isDirty
                            ? "تعديل مؤقت غير محفوظ"
                            : hasSavedValue
                              ? "مطابقة للقيمة المحفوظة"
                              : "يمكنك استخدامها مؤقتاً أو حفظها لاحقاً"}
                    </div>
                </div>

                <div className="percentage-card__panel percentage-card__formula">
                    <span className="percentage-card__panel-label">المعادلة الحالية</span>
                    <div className="percentage-card__formula-line">
                        <strong>{displayPercentage}</strong>
                        <span className="percentage-card__formula-mark">×</span>
                        <strong>{formatStatNumber(basisValue)}</strong>
                    </div>
                    <div className="percentage-card__formula-hint">{basisLabel}</div>
                </div>

                <div className="percentage-card__panel percentage-card__result">
                    <span className="percentage-card__panel-label">الناتج الحالي</span>
                    <strong className="percentage-card__result-value">
                        {formatStatNumber(resultValue)}
                    </strong>
                    <div className="percentage-card__result-note">
                        ناتج التطبيق المباشر على العرض
                    </div>
                </div>
            </div>

            <div className="percentage-card__footer">
                <div className="percentage-card__hint">{hintText}</div>
                <div className="percentage-card__actions">
                    <button type="button" className="percentage-card__ghost" onClick={onReset}>
                        رجوع {hasSavedValue ? "للمحفوظ" : "لـ 5%"}
                    </button>
                    <button
                        type="button"
                        className="percentage-card__primary"
                        onClick={onPersist}
                        disabled={!canPersist || isSaving}
                    >
                        {isSaving ? "جاري الحفظ..." : saveLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PercentageSummaryCard;
