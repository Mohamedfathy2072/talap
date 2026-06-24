import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";

import { Form } from "react-bootstrap";

import { CSSTransition } from "react-transition-group";
import { Ring } from "@uiball/loaders";
import useOptions from "hooks/useOptions";
import OptionGroup from "./OptionGroup/OptionGroup";
import useGroups from "hooks/useGroups";

const AddOptions = (props) => {
    const form = useRef();
    const nodeRef = useRef();
    const { loading, addOption, error } = useGroups();
    const [productOptions, setProductOptions] = useState([]);
    const { options, fetchOptions } = useOptions();

    useEffect(() => {
        fetchOptions({});
    }, []);

    const getOptionData = (data) => {
        const options = productOptions.filter((option) => +option.id !== +data.id);
        options.push(data);
        setProductOptions(options);
    };

    const submitHandler = async (e) => {
        e.preventDefault();

        try {
            const response = await addOption({
                name: productOptions[0].name,
                type: productOptions[0].type,
                options: productOptions[0].options,
            });
            // Assuming `response` contains information to check if the operation succeeded

            props.showMessage("success", "تمت الاضافه", "تمت إضافه القسم بنجاح");
            props.close(); // Uncomment if you need to close a modal or similar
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
                            <h5>إضافة إضافه</h5>
                            <FontAwesomeIcon icon={faClose} onClick={props.close} />
                        </div>
                        <Form className="form" ref={form} onSubmit={submitHandler}>
                            <OptionGroup
                                index={1}
                                getOptionData={getOptionData}
                                options={options}
                            />
                            <div className="buttons">
                                <button className="cancel" onClick={props.close} type="button">
                                    إلغاء
                                </button>
                                <button className="button" type="submit">
                                    إضافه
                                </button>
                            </div>
                        </Form>
                    </div>
                </CSSTransition>
            </div>
        </>
    );
};
export default AddOptions;
