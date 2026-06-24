import DropDownButtons from "components/Ui/DropDownButtons/DropDownButtons";
import TableBodyCells from "components/Ui/TableBodyCells/TableBodyCells";
import MenuSimple from "./Dropdown";
import { NavLink } from "react-router-dom";
import UpdateTime from "./updateTime";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { faMapLocationDot } from "@fortawesome/free-solid-svg-icons";
import { useSelector } from "react-redux";

const Order = (props) => {
    const adminInfo = useSelector((state) => state.auth.userData);
    const date = new Date(props.order.createdAt);
    const updateTime = async (time) => {
        const fm = new FormData();
        fm.append("time", time);
        await props.editOrder(props.order.id, fm, "delivery");
    };

    const cellRenderers = {
        id: () => (
            <td>
                <NavLink style={{ color: "blue" }} to={`/deliveryOrders/${props.order?.id}`}>
                    {props.order?.id}
                </NavLink>
            </td>
        ),
        name: () => (
            <td className="name">
                <span>
                    <div>
                        <h6>{props.order?.name}</h6>
                        <p>{props.order?.phone}</p>
                    </div>
                </span>
            </td>
        ),
        vendor: () => <td>{props.order?.vendor?.user.name}</td>,
        total: () => <td>{props.order?.total} شيكل</td>,
        status: () => (
            <td>
                <MenuSimple
                    id={props.order.id}
                    updateOrder={props.editOrder}
                    status={props.order?.status}
                    showMessage={props.showMessage}
                />
            </td>
        ),
        prepTime: () => (
            <td>
                <UpdateTime updateTime={updateTime} value={props.order?.time} />
            </td>
        ),
        delivery: () => (
            <td>{props.order?.deliveryId ? props.order.delivery.user.name : "لا يوجد"}</td>
        ),
        type: () => <td>{"توصيل"}</td>,
        createdAt: () => <td>{date.toLocaleString()}</td>,
        deletedForVendor: () => (
            <td style={{ color: props.order.deleted_for_vendor ? "red" : "green" }}>
                {props.order.deleted_for_vendor ? "نعم" : "لا"}
            </td>
        ),
        deletedForDelivery: () => (
            <td style={{ color: props.order.deleted_for_delivery ? "red" : "green" }}>
                {props.order.deleted_for_delivery ? "نعم" : "لا"}
            </td>
        ),
        actions: () => (
            <td
                style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                    paddingTop: "10px",
                }}
            >
                <a
                    href={`https://wa.me/972${props.order?.phone.slice(
                        1,
                    )}?text="مرحبا طلبت طلبية من تطبيق طلباتك"`}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <FontAwesomeIcon icon={faWhatsapp} size="xl" />
                </a>
                {props.order?.location && (
                    <a href={props.order?.location} target="_blank" rel="noopener noreferrer">
                        <FontAwesomeIcon icon={faMapLocationDot} size="xl" color="red" />
                    </a>
                )}
                <DropDownButtons
                    vendor={props.vendor}
                    delete={() => {
                        props.setSelectedOrderValue(props.order);
                        props.toggleDelete();
                    }}
                    deleteForDelivery={
                        adminInfo.role !== "vendor"
                            ? () => {
                                  props.onRequestDeleteForDelivery?.(props.order);
                              }
                            : undefined
                    }
                    deleteForDeliveryDisabled={props.order.deleted_for_delivery}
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

export default Order;
