import notfound from "assets/images/notfound.png";
import DropDownButtons from "components/Ui/DropDownButtons/DropDownButtons";
import TableBodyCells from "components/Ui/TableBodyCells/TableBodyCells";
import { useSelector } from "react-redux";
import { selectAuth } from "store/authSlice";

const User = (props) => {
    const { userData } = useSelector(selectAuth);

    const cellRenderers = {
        select: () => (
            <td>
                <input
                    type="checkbox"
                    className="form-check-input"
                    checked={props.selectedUsers.includes(props.user.id)}
                    onChange={(e) => {
                        if (e.target.checked) {
                            props.setSelectedUsers((prev) => [...prev, props.user.id]);
                        } else {
                            props.setSelectedUsers((prev) =>
                                prev.filter((id) => id !== props.user.id),
                            );
                        }
                    }}
                />
            </td>
        ),
        id: () => <td>{props.user?.id}</td>,
        name: () => (
            <td className="name">
                <span>
                    <div>
                        <img
                            src={
                                props.user.image && props.user.image !== "null"
                                    ? props.user.image
                                    : notfound
                            }
                            alt="user"
                        />
                    </div>
                    <div>
                        <h6>{props.user?.name}</h6>
                        <p>{props.user?.phone}</p>
                    </div>
                </span>
            </td>
        ),
        address: () => <td>{props.user?.address || "لا يوجد"}</td>,
        city: () => <td>{props.user?.city ? props.user.city.name : "لا يوجد"}</td>,
        areasCount: () => (
            <td>{props.user?.delivery ? props.user.delivery.areas.length : "لا يوجد"}</td>
        ),
        role: () => (
            <td>
                {props.user?.role === "customer"
                    ? "مستخدم"
                    : props.user?.role === "vendor"
                      ? "مطعم"
                      : props.user?.role === "delivery"
                        ? "ديلفرى"
                        : props.user?.admin?.super_admin
                          ? "مشرف عام"
                          : "مشرف"}
            </td>
        ),
        block: () => (
            <td>
                <button
                    className="btn btn-sm"
                    style={{
                        backgroundColor: props.user?.isBlocked ? "#dc3545" : "#198754",
                        color: "#fff",
                        minWidth: "90px",
                    }}
                    onClick={() => props.onToggleBlock(props.user)}
                >
                    {props.user?.isBlocked ? "محظور" : "غير محظور"}
                </button>
            </td>
        ),
        actions: () => (
            <td>
                <DropDownButtons
                    user={props.user}
                    edit={() => {
                        props.setSelectedUserValue(props.user);
                        props.toggleEditForm();
                    }}
                    delete={() => {
                        props.setSelectedUserValue(props.user);
                        props.toggleDelete();
                    }}
                    changePassword={() => {
                        props.setSelectedUserValue(props.user);
                        props.toggleChangePassword();
                    }}
                    impersonate={
                        userData?.super_admin && props.user.id !== userData?.id
                            ? () => props.onImpersonate(props.user)
                            : null
                    }
                ></DropDownButtons>
            </td>
        ),
    };

    return (
        <tr className="item">
            <TableBodyCells visibleColumns={props.visibleColumns} renderers={cellRenderers} />
        </tr>
    );
};

export default User;
