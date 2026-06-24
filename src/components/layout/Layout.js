import "./layout.scss";
import SideBar from "./Sidebar/SideBar";
import Navbar from "./Navbar/Navbar";
import { Outlet } from "react-router-dom";
import { useState } from "react";
import { useSelector } from "react-redux";
import { AUTO_PRINT_STORAGE_KEY } from "constants/autoPrint";
import ImpersonationBanner from "components/Ui/ImpersonationBanner/ImpersonationBanner";

const Layout = (props) => {
    const adminInfo = useSelector((state) => state.auth.userData);
    const isVendorDashboard = adminInfo?.role === "vendor";
    const [autoPrintConfigured, setAutoPrintConfiguredState] = useState(() => {
        return localStorage.getItem(AUTO_PRINT_STORAGE_KEY) === "true";
    });

    const setAutoPrintConfigured = (value) => {
        const nextValue = Boolean(value);
        setAutoPrintConfiguredState(nextValue);
        localStorage.setItem(AUTO_PRINT_STORAGE_KEY, String(nextValue));
    };

    return (
        <>
            <ImpersonationBanner />
            <SideBar />
            <Navbar
                newOrder={props.newOrder}
                autoPrintConfigured={autoPrintConfigured}
                isVendorDashboard={isVendorDashboard}
            />
            <main>
                <Outlet
                    context={{
                        autoPrintConfigured,
                        isVendorDashboard,
                        setAutoPrintConfigured,
                    }}
                />
            </main>
        </>
    );
};
export default Layout;
