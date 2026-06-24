import "./addVendor.scss";
import { Switch } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { Form } from "react-bootstrap";

import { Ring } from "@uiball/loaders";
import { useNavigate, useParams } from "react-router-dom";
import useVendors from "hooks/useVendors";
import profileImage from "assets/images/profile.jpg";
import coverImage from "assets/images/notfound.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrashCan } from "@fortawesome/free-regular-svg-icons";
import useArea from "hooks/useArea";
import AreaCost from "../AddVendorPage/AreaCost/AreaCost";
import useVendorCategories from "hooks/useVendorCategories";
import Select from "react-select";
import useCity from "hooks/useCity";

const EditVendor = (props) => {
    const { loading, updateVendor, error, addDeliveryCost, getVendor, deleteArea } = useVendors();
    const { categories } = useVendorCategories();
    const [newCategories, setNewCategories] = useState([]);
    const [seletedCategories, setSelectedCategories] = useState([]);
    const [image, setImage] = useState(profileImage);
    const [cover, setCover] = useState(coverImage);
    const [areaNumber, setAreaNumber] = useState([]);
    const [vendorAreas, setVendorArea] = useState([]);
    const [city, setCity] = useState(null);
    const [vendor, setVendor] = useState([]);
    const [orderMethod, setOrderMethod] = useState("cart");
    const [vendorType, setVendorType] = useState("restaurant");
    const [vendorStatus, setVendorStatus] = useState("open");
    const [freeDeliveryEnabled, setFreeDeliveryEnabled] = useState(false);
    const [freeDeliveryLimit, setFreeDeliveryLimit] = useState(0);
    const { areas } = useArea();
    const form = useRef();
    const imageRef = useRef();
    const coverRef = useRef();
    const navigate = useNavigate();
    const { id } = useParams();
    const { cities } = useCity();

    const handleChange = (selectedOptions) => {
        setSelectedCategories(selectedOptions);
    };

    const deleteAreaHandler = async (id) => {
        const checkExist = areaNumber.findIndex((option) => +option.id === +id);

        if (checkExist > -1) {
            await deleteArea(id);
        }

        const newOptions = areaNumber.filter((option) => +option.id !== +id);

        setAreaNumber(newOptions);
    };

    useEffect(() => {
        const fetchVendor = async () => {
            try {
                const response = await getVendor(id);

                if (response) {
                    setVendor(response.results);
                    setCity(response.results?.city?.id);
                    setOrderMethod(response.results?.email || "cart");
                    setVendorType(response.results?.type || "restaurant");
                    setVendorStatus(response.results?.status || "open");
                    setFreeDeliveryEnabled(!!response.results?.free_delivery_enabled);
                    setFreeDeliveryLimit(response.results?.free_delivery_limit || 0);
                    setImage(response.results.image || profileImage);
                    setCover(response.results.cover || coverImage);

                    setSelectedCategories(
                        response.results.vendorCategories.map((category) => {
                            return { value: category.id, label: category.name };
                        }),
                    );
                    const areasInputs = response.results.areas.map((area) => ({
                        id: area.delivery_cost.id,
                        area: area,
                    }));
                    setAreaNumber(areasInputs);
                }
            } catch (error) {
                console.log(error);
            }
        };
        if (categories) {
            setNewCategories(
                categories.map((category) => {
                    return { value: category.id, label: category.name };
                }),
            );
        }
        fetchVendor();
    }, [id, categories, areas]);

    const getAreaCost = (data) => {
        const areas = vendorAreas.filter((option) => +option.id !== +data.id);
        areas.push(data);
        setVendorArea(areas);
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        const vendorData = new FormData();

        seletedCategories.forEach((category) => {
            vendorData.append("categories[]", category.value);
        });
        if (imageRef.current.value) {
            vendorData.append("image", imageRef.current.files[0], imageRef.current.files[0].name);
        }
        if (coverRef.current.value) {
            vendorData.append("cover", coverRef.current.files[0], coverRef.current.files[0].name);
        }

        vendorData.append("id", vendor.id);
        vendorData.append("name", form.current[0].value);
        vendorData.append("phone", form.current[1].value);
        vendorData.append("address", form.current[2].value);
        vendorData.append("delivery_time", form.current[3].value);
        vendorData.append("free_delivery_enabled", freeDeliveryEnabled);
        vendorData.append("free_delivery_limit", freeDeliveryLimit || 0);
        vendorData.append("direction", form.current[6].value);
        vendorData.append("email", orderMethod);
        vendorData.append("type", vendorType);
        vendorData.append("status", vendorStatus);
        vendorData.append("cityId", form.current[11].value);

        if (form.current[11].value) {
            vendorData.append("password", form.current[12].value);
            vendorData.append("confirm_password", form.current[13].value);
        }

        try {
            const response = await updateVendor(vendorData);
            // Assuming `response` contains information to check if the operation succeeded
            console.log(vendorAreas);

            const costsRes = await addDeliveryCost({
                vendorId: vendor.id,
                costs: vendorAreas,
            });

            if (response.name && costsRes.results) {
                props.showMessage("success", "تم التعديل", "تم تعديل المطعم بنجاح");
                // navigate("/vendors");
            } else {
                props.showMessage("error", "هناك خطأ", response.message || "حدث خطأ غير متوقع");
            }
        } catch (err) {
            console.error("Error adding vendor:", err);
            props.showMessage("error", "هناك خطأ", error || "حدث خطأ غير متوقع");
        }
    };

    return (
        <div className={`add-vendor`}>
            {loading ? (
                <div className="loading-spinner center">
                    <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                </div>
            ) : null}
            <h3 className="text-center" style={{ marginBottom: "20px" }}>
                تعديل مطعم
            </h3>
            <div className="images">
                <div className="image-input">
                    <FontAwesomeIcon
                        onClick={() => {
                            setImage(profileImage);
                            imageRef.current.value = "";
                        }}
                        icon={faTrashCan}
                        size="lg"
                        color="red"
                    />
                    <label htmlFor="image">
                        <img src={image} alt="profile" />
                    </label>
                    <input
                        type="file"
                        ref={imageRef}
                        onChange={(e) => {
                            if (e.target.files[0]) {
                                setImage(URL.createObjectURL(e.target.files[0]));
                            }
                        }}
                        accept=".png,.jpg,.jpeg,.svg,.webp"
                        name="image"
                        id="image"
                    />
                </div>
                <div className="image-input">
                    <FontAwesomeIcon
                        onClick={() => {
                            setCover(coverImage);
                            coverRef.current.value = "";
                        }}
                        icon={faTrashCan}
                        size="lg"
                        color="red"
                    />
                    <label htmlFor="cover">
                        <img src={cover} alt="cover" />
                    </label>
                    <input
                        ref={coverRef}
                        type="file"
                        onChange={(e) => {
                            if (e.target.files[0]) {
                                setCover(URL.createObjectURL(e.target.files[0]));
                            }
                        }}
                        accept=".png,.jpg,.jpeg,.svg,.webp"
                        name="cover"
                        id="cover"
                    />
                </div>
            </div>
            <form ref={form} className="row row-cols-1" onSubmit={submitHandler}>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="name">
                        <Form.Label>
                            اسم المطعم<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Control
                            type="text"
                            defaultValue={vendor?.name}
                            placeholder="اسم المطعم"
                            required
                        />
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="phone">
                        <Form.Label>
                            رقم الهاتف<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Control
                            defaultValue={vendor?.phone}
                            type="text"
                            placeholder="رقم الهاتف"
                            required
                        />
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="address">
                        <Form.Label>
                            العنوان<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Control
                            defaultValue={vendor?.address}
                            type="text"
                            placeholder="العنوان"
                            required
                        />
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="phone">
                        <Form.Label>
                            وقت التوصيل<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Control
                            type="number"
                            placeholder="وقت التوصيل"
                            min={0}
                            defaultValue={vendor?.delivery_time}
                            required
                        />
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="free">
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Form.Label style={{ marginBottom: 0 }}>
                                قيمه التوصيل المجاني
                            </Form.Label>
                            <Switch
                                color="warning"
                                size="small"
                                checked={freeDeliveryEnabled}
                                onChange={(e) => setFreeDeliveryEnabled(e.target.checked)}
                            />
                        </div>
                        <Form.Control
                            type={freeDeliveryEnabled ? "number" : "text"}
                            min={0}
                            value={freeDeliveryEnabled ? freeDeliveryLimit : "لا يوجد"}
                            onChange={(e) => setFreeDeliveryLimit(e.target.value)}
                            disabled={!freeDeliveryEnabled}
                        />
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="address">
                        <Form.Label>
                            رابط الخريطه<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="رابط الخريطه"
                            defaultValue={vendor?.direction}
                            required
                        />
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="type">
                        <Form.Label>
                            طريقه الطلب<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Select
                            required
                            value={orderMethod}
                            onChange={(e) => setOrderMethod(e.target.value)}
                        >
                            <option value={"cart"}>السله</option>
                            <option value={"phone"}>الهاتف</option>
                        </Form.Select>
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="status">
                        <Form.Label>
                            النوع<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Select
                            required
                            value={vendorType}
                            onChange={(e) => setVendorType(e.target.value)}
                        >
                            <option value={"restaurant"}>مطعم</option>
                            <option value={"supermarket"}>سوبر ماركت</option>
                        </Form.Select>
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="status">
                        <Form.Label>
                            الحاله<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Select
                            required
                            value={vendorStatus}
                            onChange={(e) => setVendorStatus(e.target.value)}
                        >
                            <option value={"close"}>مغلق</option>
                            <option value={"open"}>مفتوح</option>
                            <option value={"soon"}>قريبا</option>
                            <option value={"busy"}>مشغول</option>
                        </Form.Select>
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="status2">
                        <Form.Label>
                            التصنيف<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Select
                            value={seletedCategories}
                            options={newCategories}
                            isMulti
                            onChange={handleChange}
                        />
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="status">
                        <Form.Label>
                            المدينه<span style={{ color: "red" }}>*</span>
                        </Form.Label>
                        <Form.Select
                            value={city}
                            onChange={(e) => {
                                setCity(e.target.value);
                            }}
                        >
                            {cities?.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="newPass">
                        <Form.Label>كلمه المرور</Form.Label>
                        <Form.Control
                            id="newPass"
                            name="newPass"
                            type="password"
                            placeholder="كلمه المرور"
                        />
                    </Form.Group>
                </div>
                <div className="col-md-4 col-lg-4">
                    <Form.Group className="mb-3" controlId="confirm-password">
                        <Form.Label>تأكيد كلمه المرور</Form.Label>
                        <Form.Control
                            id="confirm-password"
                            name="confirm-password"
                            type="password"
                            placeholder="تأكيد كلمه المرور"
                        />
                    </Form.Group>
                </div>
                <div>
                    <button
                        style={{ margin: "40px 0 0 10px", minWidth: "fit-content" }}
                        className="button"
                        onClick={() => {
                            setAreaNumber([
                                ...areaNumber,
                                {
                                    id: areaNumber.length,
                                },
                            ]);
                        }}
                        type="button"
                    >
                        إضافه منطقه
                    </button>
                    {/* <button
            style={{ marginTop: "40px", background: "red", color: "#fff" }}
            disabled={areaNumber.length === 0 ? true : false}
            onClick={() => {
              setAreaNumber((pre) => (pre = pre.slice(0, pre.length - 1)));
              setVendorArea((pre) => (pre = pre.slice(0, pre.length - 1)));
            }}
            type="button">
            حذف منطقه
          </button> */}
                </div>
                {areaNumber?.map((item) => {
                    return (
                        <AreaCost
                            index={item?.id}
                            getAreaCost={getAreaCost}
                            areas={
                                city === "" || !city
                                    ? areas
                                    : areas.filter((area) => +area.cityId === +city)
                            }
                            key={item.id}
                            area={item?.area}
                            deleteArea={deleteAreaHandler}
                        />
                    );
                })}
                <div className="submit">
                    <button
                        style={{
                            marginTop: "20px",
                            width: "250px",
                            fontWeight: "bold",
                            float: "left",
                        }}
                        className="button"
                        type="submit"
                    >
                        حفظ التعديلات
                    </button>
                </div>
            </form>
        </div>
    );
};
export default EditVendor;
