import { faMapLocationDot } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import DropDownButtons from "components/Ui/DropDownButtons/DropDownButtons";
import TableBodyCells from "components/Ui/TableBodyCells/TableBodyCells";

const City = (props) => {
    const cellRenderers = {
        id: () => <td>{props.region?.id}</td>,
        name: () => (
            <td className="name">
                <h6>{props.region?.name}</h6>
            </td>
        ),
        topic: () => <td>{props.region?.topic}</td>,
        phone: () => <td>{props.region?.phone || "لا يوجد"}</td>,
        location: () => (
            <td>
                {props.region?.location ? (
                    <a href={props.region?.location} target="_blank" rel="noopener noreferrer">
                        <FontAwesomeIcon icon={faMapLocationDot} size="xl" color="red" />
                    </a>
                ) : (
                    "لا يوجد"
                )}
            </td>
        ),
        actions: () => (
            <td>
                <DropDownButtons
                    region={props.region}
                    edit={() => {
                        props.setSelectedRegionValue(props.region);
                        props.toggleEditForm();
                    }}
                    delete={() => {
                        props.setSelectedRegionValue(props.region);
                        props.toggleDelete();
                    }}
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

export default City;
