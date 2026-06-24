import "./home.scss";
import useHome from "hooks/useHome";
import { useEffect, useRef, useState } from "react";
import { Ring } from "@uiball/loaders";
import { Toast } from "primereact/toast";
import { Form } from "react-bootstrap";
import useCity from "hooks/useCity";
import Alerts from "./Alerts/Alert";

const Setting = () => {
    const [data, setData] = useState();
    const { loading, fetchAlerts, updateAlertsContent, sendNotification } = useHome();
    // const statusForm = useRef();
    // const alertForm = useRef();
    // const pointsForm = useRef();
    const toast = useRef(null);
    const { cities } = useCity();
    // const [seleteddialogCities, setSelectedDialogCities] = useState([]);

    const fetchNumbers = async () => {
        try {
            const response = await fetchAlerts();

            // setSelectedAlertCities(response.alert.cities.map((c) => c.id));
            // setSelectedDialogCities(response.app_status.cities.map((c) => c.id));

            setData(response);
        } catch (error) {
            console.log(error);
        }
    };
    useEffect(() => {
        fetchNumbers();
    }, []);

    const showMessage = (type, head, content) => {
        toast.current.show({
            severity: type,
            summary: head,
            detail: content,
            life: 3000,
        });
    };

    // const statusSubmitHandler = async (e) => {
    //   e.preventDefault();
    //   const alertData = new FormData();

    //   seleteddialogCities.forEach((c) => {
    //     alertData.append("cities[]", c);
    //   });
    //   alertData.append("name", "app_status");
    //   alertData.append("content", statusForm.current[0].value);
    //   alertData.append("active", statusForm.current[1].checked);

    //   try {
    //     await updateAlertsContent(alertData);
    //     fetchNumbers();
    //     showMessage("success", "تم التعديل", "تم التعديل بنجاح");
    //   } catch (error) {
    //     console.log(error);
    //   }
    // };
    // const pointsSubmitHandler = async (e) => {
    //   e.preventDefault();

    //   const alertData = new FormData();

    //   alertData.append("name", "points");
    //   alertData.append("content", pointsForm.current[0].value);
    //   alertData.append("active", pointsForm.current[1].checked);
    //   try {
    //     await updateAlertsContent(alertData);
    //     fetchNumbers();
    //     showMessage("success", "تم التعديل", "تم التعديل بنجاح");
    //   } catch (error) {
    //     console.log(error);
    //   }
    // };

    const notificationSubmitHandler = async (e) => {
        e.preventDefault();
        try {
            await sendNotification({
                topic: e.target[0].value.trim(),
                title: e.target[1].value,
                description: e.target[2].value,
            });
            showMessage("success", "تم ارسال اشعار بنجاح", "تم الارسال");
        } catch (error) {
            console.log(error);
        }
    };
    return (
        <div className="settings">
            <Toast style={{ direction: "rtl" }} ref={toast} position="top-left" />

            {loading ? (
                <div className="loadingSpinner center">
                    <Ring size={40} lineWeight={5} speed={2} color="#0f7f3d" />
                </div>
            ) : (
                <>
                    <div className="header">
                        <h2>إعدادات التطبيق</h2>
                    </div>
                    <div className="alerts">
                        <div className=" row row-col-1 row-cols-md-3">
                            <div className="col">
                                <div className="cont">
                                    <h5>ارسال اشعار</h5>
                                    <form onSubmit={notificationSubmitHandler}>
                                        <div style={{ minHeight: "130px" }}>
                                            <div className="mb-3">
                                                <Form.Select required>
                                                    <option value={"all"}>الكل</option>
                                                    {cities?.map((c) => (
                                                        <option key={c.id} value={`${c.topic}User`}>
                                                            {c.name}
                                                        </option>
                                                    ))}
                                                </Form.Select>
                                            </div>
                                            <div className="mb-3">
                                                <Form.Group className="mb-3" controlId="name">
                                                    <Form.Control
                                                        type="text"
                                                        placeholder="العنوان : مرحبا بك"
                                                        required
                                                    />
                                                </Form.Group>
                                            </div>
                                            <div className="mb-3">
                                                <Form.Group className="mb-3" controlId="name">
                                                    <Form.Control
                                                        type="text"
                                                        placeholder="الوصف : لدينا عروض جديده"
                                                        required
                                                    />
                                                </Form.Group>
                                            </div>
                                        </div>
                                        <div className="submit">
                                            <button
                                                style={{
                                                    margin: "auto",
                                                }}
                                                className="button"
                                                type="submit"
                                            >
                                                ارسال
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                            {/* <div className="col">
                <div className="cont">
                  <h5>نقاط الربح لكل طلب</h5>
                  <form ref={pointsForm} onSubmit={pointsSubmitHandler}>
                    <div style={{ minHeight: "130px" }}>
                      <div className="mb-3">
                        <input
                          className="form-control"
                          type="number"
                          defaultValue={data?.points?.content}
                          min={0}
                        />
                      </div>
                      <FormGroup style={{ marginBottom: "20px" }}>
                        <FormControlLabel
                          control={
                            <Switch
                              defaultChecked={data?.points?.active}
                              color="warning"
                              onChange={(e) => {}}
                            />
                          }
                          label="تفعيل"
                        />
                      </FormGroup>
                    </div>
                    <div className="submit">
                      <button
                        style={{
                          margin: "auto",
                        }}
                        className="button"
                        type="submit">
                        حفظ
                      </button>
                    </div>
                  </form>
                </div>
              </div> */}
                        </div>
                        <div style={{ marginTop: "30px" }}>
                            <h3>التنبيه</h3>
                            <Alerts data={data?.alert} fetchNumbers={fetchNumbers} />
                        </div>
                        <div style={{ marginTop: "30px" }}>
                            <h3>الاغلاق</h3>
                            <Alerts data={data?.app_status} fetchNumbers={fetchNumbers} />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
export default Setting;
