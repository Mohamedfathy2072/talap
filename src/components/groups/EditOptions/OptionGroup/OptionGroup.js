import Switch from "@mui/material/Switch";
import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import { Form } from "react-bootstrap";
import Option from "./Option/Option";
import { useEffect, useRef, useState } from "react";
import Select from "react-select";

const OptionGroup = (props) => {
    const [optionsNumber, setOptionsNumber] = useState(0);
    const [options, setOptions] = useState([]);
    const [optionsValues, setOptionsValues] = useState([]);
    const groupName = useRef();
    const single = useRef();

    const [generalOptions, setGeneralOptions] = useState([]);

    useEffect(() => {
        if (props.options) {
            setGeneralOptions(props.options.map((o) => ({ value: o.id, label: o.name })));
        }
    }, []);

    useEffect(() => {
        setOptionsValues(props.group.options);
    }, [props.group.options]);

    const setOptionData = (data) => {
        setOptionsValues((prevOptions) => {
            // Make a shallow copy of the array
            const newOptions = [...prevOptions];
            const index = newOptions.findIndex((option) => +option.id === +data.id);

            if (index > -1) {
                newOptions[index] = data; // update existing
            } else {
                newOptions.push(data); // add new
            }

            // Notify parent about change
            props.getOptionData({
                id: props.index,
                name: groupName.current.value,
                type: single.current.children[0].checked ? "multi" : "single",
                options: newOptions,
            });

            return newOptions; // <- important: return new array for state update
        });
    };

    const onChangeInputs = (e) => {
        props.getOptionData({
            id: props.index,
            name: groupName.current.value,
            type: single.current.children[0].checked ? "multi" : "single",
            options: optionsValues,
        });
    };

    useEffect(() => {
        const optionList = [];
        for (let i = 0; i < optionsNumber; i++) {
            optionList.push(<Option key={i} setOptionData={setOptionData} />);
        }
        setOptions(optionList);
    }, [optionsNumber]);

    const handleChange = (selectedOption) => {
        setOptionData({
            id: optionsValues.length,
            generalOptionId: selectedOption.value,
            generalOptionName: selectedOption.label,
            value: 0,
            group: props.index,
        });
    };

    return (
        <div className="group">
            <div className="mb-2" style={{ display: "flex" }}>
                <Form.Group className="mb-3" controlId="group-name" style={{ flexGrow: 1 }}>
                    <Form.Label>
                        اسم الخيار<span style={{ color: "red" }}>*</span>
                    </Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="اسم الخيار"
                        defaultValue={props.group?.name}
                        ref={groupName}
                        required
                        onChange={onChangeInputs}
                    />
                </Form.Group>
                <FormGroup>
                    <FormControlLabel
                        control={
                            <Switch
                                defaultChecked={props.group?.type === "single" ? false : true}
                                color="warning"
                                onChange={onChangeInputs}
                                ref={single}
                            />
                        }
                        label="خيار متعدد"
                    />
                </FormGroup>
            </div>
            <div className="mb-3">
                <Form.Label>خيارات عامه</Form.Label>
                <Select
                    style={{ width: "50%" }}
                    // value={generalOptions}
                    options={generalOptions}
                    onChange={handleChange}
                />
            </div>
            {optionsValues.map((item) => (
                <Option
                    index={item.id}
                    option={item}
                    groupIndex={props.index}
                    generalOptionId={item.generalOptionId}
                    generalOptionName={item.generalOptionName}
                    key={item.id}
                    getOptionData={setOptionData}
                    options={props.options}
                />
            ))}
            <div>
                <button
                    style={{ background: "red", color: "#fff" }}
                    // disabled={optionsNumber === 0 ? true : false}
                    onClick={() => {
                        const o = optionsValues;
                        o.pop();
                        setOptionsValues([...o]);
                    }}
                    type="button"
                >
                    حذف
                </button>
            </div>
            <hr />
        </div>
    );
};
export default OptionGroup;
