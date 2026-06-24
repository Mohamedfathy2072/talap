import { useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";

import { Form } from "react-bootstrap";

import { CSSTransition } from "react-transition-group";
import { Ring } from "@uiball/loaders";
import useOrder from "hooks/useOrder";

const EditOrder = (props) => {
    const form = useRef();
    const nodeRef = useRef();
    const { loading, editOrder } = useOrder();

    const submitHandler = async (e) => {
        e.preventDefault();
        const orderData = new FormData();

        orderData.append("name", form.current[0].value);
        orderData.append("phone", form.current[1].value);
        orderData.append("address", form.current[2].value);
        orderData.append("total", form.current[3].value);
        orderData.append("shipping", form.current[4].value);

        try {
            const response = await editOrder(props.order.id, orderData);
            //   // Assuming `response` contains information to check if the operation succeeded
            if (response.order) {
                props.showMessage("success", "تم التعديل", "تمت تعديل الطلب بنجاح");
                props.close(); // Uncomment if you need to close a modal or similar
            } else {
                props.showMessage("error", "هناك خطأ", response.message || "حدث خطأ غير متوقع");
            }
        } catch (err) {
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
                            <h5>تعديل طلب</h5>
                            <FontAwesomeIcon icon={faClose} onClick={props.close} />
                        </div>
                        <Form className="form" ref={form} onSubmit={submitHandler}>
                            <Form.Group className="mb-3" controlId="1">
                                <Form.Label>
                                    الاسم<span>*</span>
                                </Form.Label>
                                <Form.Control
                                    defaultValue={props.order?.name}
                                    type="text"
                                    placeholder=""
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="2">
                                <Form.Label>
                                    رقم الهاتف<span>*</span>
                                </Form.Label>
                                <Form.Control
                                    defaultValue={props.order?.phone}
                                    type="text"
                                    placeholder=""
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="3">
                                <Form.Label>
                                    العنوان<span>*</span>
                                </Form.Label>
                                <Form.Control
                                    defaultValue={props.order?.address}
                                    type="text"
                                    placeholder=""
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="4">
                                <Form.Label>
                                    قيمه الطلب <span>*</span>
                                </Form.Label>
                                <Form.Control
                                    defaultValue={props.order?.subtotal}
                                    type="number"
                                    min={0}
                                    placeholder=""
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="4">
                                <Form.Label>
                                    الشحن <span>*</span>
                                </Form.Label>
                                <Form.Control
                                    defaultValue={props.order?.shipping}
                                    type="number"
                                    min={0}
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
export default EditOrder;
