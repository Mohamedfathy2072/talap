import Dropdown from "react-bootstrap/Dropdown";
import DropdownButton from "react-bootstrap/DropdownButton";

import { faTrashCan, faPenToSquare } from "@fortawesome/free-regular-svg-icons";
import { faEllipsis, faUserSecret, faKey } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const DropDownButtons = (props) => {
    return (
        <DropdownButton
            id="dropdown-basic-button"
            title={<FontAwesomeIcon icon={faEllipsis} />}
            variant="none"
        >
            {props.edit ? (
                <Dropdown.Item
                    onClick={() => {
                        props.edit();
                    }}
                >
                    <FontAwesomeIcon icon={faPenToSquare} size="sm" />
                    تعديل
                </Dropdown.Item>
            ) : null}
            {props.delete ? (
                <Dropdown.Item
                    onClick={() => {
                        props.delete();
                    }}
                >
                    <FontAwesomeIcon icon={faTrashCan} size="sm" />
                    حذف
                </Dropdown.Item>
            ) : null}
            {props.deleteForVendor ? (
                <Dropdown.Item
                    disabled={props.deleteForVendorDisabled}
                    onClick={() => {
                        if (!props.deleteForVendorDisabled) {
                            props.deleteForVendor();
                        }
                    }}
                >
                    <FontAwesomeIcon icon={faTrashCan} size="sm" />
                    حذف للمطعم فقط
                </Dropdown.Item>
            ) : null}
            {props.deleteForDelivery ? (
                <Dropdown.Item
                    disabled={props.deleteForDeliveryDisabled}
                    onClick={() => {
                        if (!props.deleteForDeliveryDisabled) {
                            props.deleteForDelivery();
                        }
                    }}
                >
                    <FontAwesomeIcon icon={faTrashCan} size="sm" />
                    حذف للدلفري فقط
                </Dropdown.Item>
            ) : null}
            {props.changePassword ? (
                <Dropdown.Item
                    onClick={() => {
                        props.changePassword();
                    }}
                >
                    <FontAwesomeIcon icon={faKey} size="sm" /> تغيير كلمة المرور
                </Dropdown.Item>
            ) : null}
            {props.impersonate ? (
                <Dropdown.Item
                    onClick={() => {
                        props.impersonate();
                    }}
                >
                    <FontAwesomeIcon icon={faUserSecret} size="sm" /> انتحال هوية
                </Dropdown.Item>
            ) : null}
        </DropdownButton>
    );
};
export default DropDownButtons;
