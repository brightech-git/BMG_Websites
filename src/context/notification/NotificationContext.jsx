// src/context/NotificationContext.js
import React, { createContext, useState, useContext, useEffect, useCallback, useRef } from "react";
import NotificationModal from "../../features/notifications/components/NotificationModal";
import { useNotification as useRegisterNotification } from "../../features/notifications/hooks/notification/useNotificationQuery";
import { requestForToken, onMessageListener } from "../../notification/firebase";
import { v4 as uuidv4 } from "uuid";
import { useSelector } from "react-redux";
import { toast } from "react-toastify"; // ✅ use toast for foreground messages

const NotificationContext = createContext();

export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [showPermissionModal, setShowPermissionModal] = useState(false);
    const user = useSelector((state) => state.user.user);
    const isAuthenticated = useSelector((state) => state.user.isAuthenticated);
    const promptedDate = useRef("");
    const promptKey = `bmg-notification-last-asked:${user?.id || user?.contactNumber || "account"}`;
    const [notifData, setNotifData] = useState({ title: "", message: "", image: "" });
    const { mutate: registerDevice } = useRegisterNotification();

    const askNotification = useCallback((title, message) => {
        if (!isAuthenticated || !("Notification" in window)) return;
        if (Notification.permission !== "default") return;

        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date());
        const promptId = `${promptKey}:${today}`;
        if (promptedDate.current === promptId) return;

        try {
            if (localStorage.getItem(promptKey) === today) return;
            localStorage.setItem(promptKey, today);
        } catch {
            // Keep the daily limit for this visit when browser storage is unavailable.
        }

        promptedDate.current = promptId;
        setNotifData({ title, message, image: "" });
        setShowPermissionModal(true);
    }, [isAuthenticated, promptKey]);

    useEffect(() => {
        if (!isAuthenticated) {
            setShowPermissionModal(false);
            return;
        }

        askNotification(
            "Stay updated with BMG Jewellers",
            "Enable notifications for order updates and news."
        );
    }, [isAuthenticated, askNotification]);

    const handleEnable = async () => {
        setShowPermissionModal(false);
        if (!isAuthenticated) return;
        const fcmToken = await requestForToken();

        console.log(fcmToken ,'notificationContext');
        if (fcmToken) {
            registerDevice({
                userId: user?.id || '',
                deviceId: uuidv4(),
                deviceType: "WEB",
                fcmToken,
            });
        }
        console.log(fcmToken, 'fcmToken')
        setShowPermissionModal(false);
    };

    // ---- Foreground messages ----
    useEffect(() => {
        const unsubscribe = onMessageListener()
            .then((payload) => {
                console.log("FCM foreground payload: ", payload);
                const { title, body, image, url } = payload.data;

                toast.info(
                    <div style={{ display: "flex", alignItems: "center" }}>
                        {image && (
                            <img
                                src={image}
                                alt="notification"
                                style={{
                                    width: 40,
                                    height: 40,
                                    objectFit: "cover",
                                    borderRadius: 6,
                                    marginRight: 10,
                                }}
                            />
                        )}
                        <div>
                            <strong>{title}</strong>
                            <div>{body}</div>

                        </div>
                    </div>,
                    {
                        position: "top-right",
                        autoClose: 4000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                    }
                );
            })
            .catch((err) => console.log("FCM foreground error: ", err));

        return () => unsubscribe;
    }, []);


    return (
        <NotificationContext.Provider value={{ askNotification }}>
            {children}

            {/* Permission modal (only for asking notification permission) */}
            <NotificationModal
                show={isAuthenticated && showPermissionModal}
                title={notifData.title}
                message={notifData.message}
                image={notifData.image}
                type="permission"
                onClose={() => setShowPermissionModal(false)}
                onAllow={handleEnable}
            />
        </NotificationContext.Provider>
    );
};
