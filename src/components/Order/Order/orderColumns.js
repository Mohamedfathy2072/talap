export const ORDER_COLUMNS = [
    { id: "id", label: "#", width: "10px" },
    { id: "name", label: "الاسم", width: "100px" },
    { id: "vendor", label: "المطعم", width: "80px" },
    { id: "total", label: "المجموع", width: "50px" },
    { id: "status", label: "الحاله", width: "100px" },
    { id: "prepTime", label: "وقت التحضير", width: "100px" },
    { id: "delivery", label: "الديلفرى", width: "100px" },
    { id: "type", label: "نوع الطلب", width: "100px" },
    { id: "isFree", label: "طلب مجاني؟", width: "100px" },
    { id: "createdAt", label: "وقت الانشاء", width: "100px" },
    { id: "hasVendorStatement", label: "كشف الحساب", width: "100px" },
    { id: "deletedForVendor", label: "محذوف للمطعم", width: "80px" },
    { id: "deletedForDelivery", label: "محذوف للدلفري", width: "80px" },
    { id: "actions", label: "الاعدادات", width: "50px" },
];

export const ORDER_COLUMNS_BY_ID = ORDER_COLUMNS.reduce((acc, col) => {
    acc[col.id] = col;
    return acc;
}, {});
