import { useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";

import { Form } from "react-bootstrap";

import { CSSTransition } from "react-transition-group";
import { Ring } from "@uiball/loaders";
import useOrder from "hooks/useOrder";
import Select from "react-select";
import useArea from "hooks/useArea";

const AddWhatsAppOrder = (props) => {
    const form = useRef();
    const nodeRef = useRef();
    const { loading, AddWhatsOrder } = useOrder();
    const [vendor, setVendor] = useState(null);
    const { areas } = useArea();

    const submitHandler = async (e) => {
        e.preventDefault();
        const orderData = new FormData();

        orderData.append("vendorId", vendor.id);
        orderData.append("name", form.current[1].value);
        orderData.append("phone", form.current[2].value);
        orderData.append("areaId", form.current[3].value);
        orderData.append("address", form.current[4].value);
        orderData.append("notes", form.current[5].value);
        orderData.append("total", form.current[6].value);
        orderData.append("shipping", form.current[7].value);

        try {
            await AddWhatsOrder(orderData);
            props.showMessage("success", "تمت الاضافه", "تمت إضافه الطلب بنجاح");
            props.close();
        } catch (err) {
            props.showMessage(
                "error",
                "هناك خطأ",
                err.response?.data?.message || "حدث خطأ غير متوقع",
            );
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
                            <h5>طلب واتس</h5>
                            <FontAwesomeIcon icon={faClose} onClick={props.close} />
                        </div>
                        <Form className="form" ref={form} onSubmit={submitHandler}>
                            <Form.Group className="mb-3" controlId="0">
                                <Form.Label>
                                    المطعم<span>*</span>
                                </Form.Label>
                                <Select
                                    options={props.vendorOptions}
                                    placeholder="اختر المطعم"
                                    isSearchable
                                    onChange={(selected) => {
                                        setVendor(
                                            props.vendors.find((v) => +v.id === +selected.value),
                                        );
                                    }}
                                />
                            </Form.Group>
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
                                    {areas
                                        .filter((a) => a.cityId === vendor?.cityId)
                                        ?.map((c) => (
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
                            <Form.Group className="mb-3" controlId="3">
                                <Form.Label>
                                    قيمه التوصيل <span>*</span>
                                </Form.Label>
                                <Form.Control type="number" min={0} placeholder="" required />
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
export default AddWhatsAppOrder;
