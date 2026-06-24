import { useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";

import { Form } from "react-bootstrap";

import { CSSTransition } from "react-transition-group";
import { Ring } from "@uiball/loaders";
import useArea from "hooks/useArea";

const EditRegion = (props) => {
    const form = useRef();
    const nodeRef = useRef();
    const { loading, editArea, error } = useArea();

    const submitHandler = async (e) => {
        e.preventDefault();
        const regionData = new FormData();

        regionData.append("id", props.region.id);

        if (form.current[0].files[0]) {
            regionData.append("image", form.current[0].files[0], form.current[0].files[0].name);
        }

        regionData.append("name", form.current[1].value);
        regionData.append("cityId", form.current[2].value);
        regionData.append("location", form.current[3].value);

        try {
            const response = await editArea(regionData);
            // Assuming `response` contains information to check if the operation succeeded

            if (response.name) {
                props.showMessage("success", "تم التعديل", "تم تعديل ألمنطقه بنجاح");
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
                            <h5>تديل منطقه</h5>
                            <FontAwesomeIcon icon={faClose} onClick={props.close} />
                        </div>
                        <Form className="form" ref={form} onSubmit={submitHandler}>
                            <Form.Group className="mb-3" controlId="image">
                                <Form.Label>صوره المنطقه</Form.Label>
                                <Form.Control type="file" accept=".png,.jpg,.jpeg,.svg,.webp" />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="name">
                                <Form.Label>
                                    اسم المنطقه<span>*</span>
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    defaultValue={props.region?.name}
                                    placeholder="اسم القسم"
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="status">
                                <Form.Label>المدينه</Form.Label>
                                <Form.Select>
                                    {props.cities?.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="location">
                                <Form.Label>الموقع</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder=""
                                    defaultValue={props.region?.location}
                                />
                            </Form.Group>
                            <div className="buttons">
                                <button className="cancel" onClick={props.close} type="button">
                                    إلغاء
                                </button>
                                <button className="button" type="submit">
                                    حفظ منطقه
                                </button>
                            </div>
                        </Form>
                    </div>
                </CSSTransition>
            </div>
        </>
    );
};
export default EditRegion;
