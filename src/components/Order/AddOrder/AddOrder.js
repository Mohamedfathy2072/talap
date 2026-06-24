import { useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";

import { Form } from "react-bootstrap";

import { CSSTransition } from "react-transition-group";
import { Ring } from "@uiball/loaders";
import { useSelector } from "react-redux";
import useOrder from "hooks/useOrder";

const AddOrder = (props) => {
    const form = useRef();
    const nodeRef = useRef();
    const adminInfo = useSelector((state) => state.auth.userData);
    const { loading, createDeliveryOrder } = useOrder();
    const submitHandler = async (e) => {
        e.preventDefault();
        const orderData = new FormData();

        orderData.append("name", form.current[0].value);
        orderData.append("phone", form.current[1].value);
        orderData.append("areaId", form.current[2].value);
        orderData.append("address", form.current[3].value);
        orderData.append("notes", form.current[4].value);
        orderData.append("total", form.current[5].value);
        orderData.append("time", form.current[6].value);

        try {
            const response = await createDeliveryOrder(orderData);
            //   // Assuming `response` contains information to check if the operation succeeded
            if (response.order) {
                props.showMessage("success", "تمت الاضافه", "تمت إضافه الطلب بنجاح");
                props.close(); // Uncomment if you need to close a modal or similar
            } else {
                props.showMessage("error", "هناك خطأ", response.message || "حدث خطأ غير متوقع");
            }
        } catch (err) {
            console.error("Error adding vendor:", err);
            props.showMessage("error", "هناك خطأ", err || "حدث خطأ غير متوقع");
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
                            <h5>طلب ديلفرى</h5>
                            <FontAwesomeIcon icon={faClose} onClick={props.close} />
                        </div>
                        <Form className="form" ref={form} onSubmit={submitHandler}>
                            <Form.Group className="mb-3" controlId="1">
                                <Form.Label>
                                    الاسم<span>*</span>
                                </Form.Label>
                                <Form.Control type="text" placeholder="" required />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="2">
                                <Form.Label>
                                    رقم الهاتف<span>*</span>
                                </Form.Label>
                                <Form.Control type="text" placeholder="" required />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="status">
                                <Form.Label>
                                    المنطقه<span>*</span>
                                </Form.Label>
                                <Form.Select>
                                    {adminInfo.areas?.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="3">
                                <Form.Label>
                                    العنوان<span>*</span>
                                </Form.Label>
                                <Form.Control type="text" placeholder="" required />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="3">
                                <Form.Label>تفاصيل اخري</Form.Label>
                                <Form.Control type="text" placeholder="" />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="4">
                                <Form.Label>
                                    قيمه الطلب <span>*</span>
                                </Form.Label>
                                <Form.Control type="number" min={0} placeholder="" required />
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="4">
                                <Form.Label>
                                    وقت التحضير <span>*</span>
                                </Form.Label>
                                <Form.Control
                                    type="number"
                                    min={5}
                                    defaultValue={5}
                                    step={5}
                                    placeholder=""
                                    required
                                />
                            </Form.Group>
                            <div className="buttons">
                                <button className="cancel" onClick={props.close} type="button">
                                    إلغاء
                                </button>
                                <button className="button" type="submit">
                                    إرسال
                                </button>
                            </div>
                        </Form>
                    </div>
                </CSSTransition>
            </div>
        </>
    );
};
export default AddOrder;
