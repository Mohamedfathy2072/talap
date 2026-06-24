import { useDispatch, useSelector } from "react-redux";
import {
    authSliceActions,
    selectAuth,
    selectIsImpersonating,
    selectOriginalToken,
} from "store/authSlice";
import { api } from "api";
import { getProfile } from "api/apiURLs";
import "./ImpersonationBanner.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserSecret, faArrowRightFromBracket } from "@fortawesome/free-solid-svg-icons";

const ImpersonationBanner = () => {
    const isImpersonating = useSelector(selectIsImpersonating);
    const originalToken = useSelector(selectOriginalToken);
    const { userData } = useSelector(selectAuth);
    const dispatch = useDispatch();

    const handleStopImpersonation = async () => {
        // Restore the original token in localStorage first so the axios
        // interceptor picks it up for the profile fetch below.
        dispatch(authSliceActions.stopImpersonation({ token: originalToken }));
        try {
            const response = await api.get(getProfile);
            dispatch(authSliceActions.login({ ...response.data, token: originalToken }));
        } catch {
            // Profile fetch failed — token is already restored, page will
            // re-hydrate on next navigation via ProtectedRoute.
        }
    };

    if (!isImpersonating) return null;

    return (
        <div className="impersonation-banner">
            <FontAwesomeIcon icon={faUserSecret} />
            <span>
                أنت تتصفح كـ <strong>{userData?.name}</strong>
            </span>
            <button onClick={handleStopImpersonation}>
                <FontAwesomeIcon icon={faArrowRightFromBracket} />
                العودة لحسابك
            </button>
        </div>
    );
};

export default ImpersonationBanner;
