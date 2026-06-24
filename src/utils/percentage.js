export const DEFAULT_VENDOR_PERCENTAGE = 5;
export const DEFAULT_DELIVERY_PERCENTAGE = 15;

export const parsePercentageInput = (value) => {
    if (value === "" || value === null || typeof value === "undefined") {
        return null;
    }

    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) {
        return null;
    }

    return Math.min(100, Math.max(0, Number(numericValue.toFixed(2))));
};

export const getBaselinePercentage = (persistedPercentage, forType) => {
    return (
        persistedPercentage ??
        (forType === "delivery" ? DEFAULT_DELIVERY_PERCENTAGE : DEFAULT_VENDOR_PERCENTAGE)
    );
};

export const formatStatNumber = (value) => {
    return Number(value || 0).toLocaleString(undefined, {
        maximumFractionDigits: 2,
    });
};
