import { useRef, useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";

import { Form } from "react-bootstrap";

import { CSSTransition } from "react-transition-group";
import { Ring } from "@uiball/loaders";
import { Switch } from "@mui/material";
import useCity from "hooks/useCity";

const EditCity = (props) => {
    const form = useRef();
    const nodeRef = useRef();
    const { loading, editCity, error } = useCity();
    const [newUserFreeDeliveryEnabled, setNewUserFreeDeliveryEnabled] = useState(false);
    const [newUserFreeDeliveryOrderLimit, setNewUserFreeDeliveryOrderLimit] = useState(0);
    const [freeDeliveryAfterNEnabled, setFreeDeliveryAfterNEnabled] = useState(false);
    const [freeDeliveryAfterNCount, setFreeDeliveryAfterNCount] = useState(0);

    useEffect(() => {
        setNewUserFreeDeliveryEnabled(!!props.region?.new_user_free_delivery_enabled);
        setNewUserFreeDeliveryOrderLimit(props.region?.new_user_free_delivery_order_limit || 0);
        setFreeDeliveryAfterNEnabled(!!props.region?.free_delivery_after_n_orders_enabled);
        setFreeDeliveryAfterNCount(props.region?.free_delivery_after_n_orders_count || 0);
    }, [props.region]);

    const submitHandler = async (e) => {
        e.preventDefault();
        const regionData = new FormData();

        regionData.append("id", props.region.id);
        regionData.append("name", form.current[0].value);
        regionData.append("topic", form.current[1].value);
        regionData.append("phone", form.current[2].value);
        regionData.append("location", form.current[3].value);
        regionData.append("new_user_free_delivery_enabled", newUserFreeDeliveryEnabled);
        regionData.append("new_user_free_delivery_order_limit", newUserFreeDeliveryOrderLimit || 0);
        regionData.append("free_delivery_after_n_orders_enabled", freeDeliveryAfterNEnabled);
        regionData.append("free_delivery_after_n_orders_count", freeDeliveryAfterNCount || 0);

        try {
            const response = await editCity(regionData);
            // Assuming `response` contains information to check if the operation succeeded

            if (response) {
                props.showMessage("success", "تم التعديل", "تم تعديل المدينه بنجاح");
                props.close(); // Uncomment if you need to close a modal or similar
            } else {
                props.showMessage(
                    "error",
                    "هناك خطأ",
                    response.response.data.message || "حدث خطأ غير متوقع",
                );
            }
        } catch (err) {
            console.error("Error adding vendor:", err);
            props.showMessage("error", "هناك خطأ", error || "حدث خطأ غير متوقع");
        }
    };

    return (
        <>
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
                        {loading ? (
                            <div className="loading-spinner center">
                                <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                            </div>
                        ) : null}
                        <div className="head center">
                            <h5>تعديل مدينه</h5>
                            <FontAwesomeIcon icon={faClose} onClick={props.close} />
                        </div>
                        <Form className="form" ref={form} onSubmit={submitHandler}>
                            <Form.Group className="mb-3" controlId="name">
                                <Form.Label>
                                    اسم المدينه<span>*</span>
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    defaultValue={props.region?.name}
                                    placeholder="اسم المدينه"
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="name">
                                <Form.Label>
                                    اسم المدينه باللغه الانجليزيه<span>*</span>
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="اسم المدينه باللغه الانجليزي"
                                    defaultValue={props.region?.topic}
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="name">
                                <Form.Label>
                                    رقم الهاتف<span>*</span>
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="رقم الهاتف"
                                    defaultValue={props.region?.phone}
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="location">
                                <Form.Label>الموقع</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder=""
                                    defaultValue={props.region?.location}
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="newUserFreeDelivery">
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <Form.Label style={{ marginBottom: 0 }}>
                                        توصيل مجاني للمستخدمين الجدد
                                    </Form.Label>
                                    <Switch
                                        color="warning"
                                        size="small"
                                        checked={newUserFreeDeliveryEnabled}
                                        onChange={(e) =>
                                            setNewUserFreeDeliveryEnabled(e.target.checked)
                                        }
                                    />
                                </div>
                                <Form.Control
                                    type={newUserFreeDeliveryEnabled ? "number" : "text"}
                                    min={0}
                                    value={
                                        newUserFreeDeliveryEnabled
                                            ? newUserFreeDeliveryOrderLimit
                                            : "لا يوجد"
                                    }
                                    onChange={(e) =>
                                        setNewUserFreeDeliveryOrderLimit(e.target.value)
                                    }
                                    disabled={!newUserFreeDeliveryEnabled}
                                    placeholder="عدد الطلبات"
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="freeDeliveryAfterN">
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <Form.Label style={{ marginBottom: 0 }}>
                                        توصيل مجاني بعد عدد معين من الطلبات
                                    </Form.Label>
                                    <Switch
                                        color="warning"
                                        size="small"
                                        checked={freeDeliveryAfterNEnabled}
                                        onChange={(e) =>
                                            setFreeDeliveryAfterNEnabled(e.target.checked)
                                        }
                                    />
                                </div>
                                <Form.Control
                                    type={freeDeliveryAfterNEnabled ? "number" : "text"}
                                    min={0}
                                    value={
                                        freeDeliveryAfterNEnabled
                                            ? freeDeliveryAfterNCount
                                            : "لا يوجد"
                                    }
                                    onChange={(e) => setFreeDeliveryAfterNCount(e.target.value)}
                                    disabled={!freeDeliveryAfterNEnabled}
                                    placeholder="عدد الطلبات"
                                />
                            </Form.Group>
                            <div className="buttons">
                                <button className="cancel" onClick={props.close} type="button">
                                    إلغاء
                                </button>
                                <button className="button" type="submit">
                                    حفظ
                                </button>
                            </div>
                        </Form>
                    </div>
                </CSSTransition>
            </div>
        </>
    );
};
export default EditCity;
