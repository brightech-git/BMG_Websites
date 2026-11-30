import React, { useState, useEffect } from "react";
import { usePincode } from "../../context/pinocde/PincodeContext";
import { useCheckPincode } from "../../features/address/hooks/pincode/usePincode";

function PincodeChecker() {
    const { pincode: currentPincode, pincodeData: currentPincodeData, updatePincode } = usePincode(); // Get from context

    const [pincode, setPincode] = useState(currentPincode);
    const [statusMessage, setStatusMessage] = useState("");
    const [isChecking, setIsChecking] = useState(false);
    const [animationKey, setAnimationKey] = useState(0);
    const [showUpdateForm, setShowUpdateForm] = useState(false);

    const { data, isLoading: loading, isError: error } = useCheckPincode(pincode);

    // Sync local pincode state with context
    useEffect(() => {
        setPincode(currentPincode);
    }, [currentPincode]);

    const handleChange = (e) => {
        let value = e.target.value.replace(/\D/g, "");
        if (value.length > 6) return;
        setStatusMessage("");
        setIsChecking(false);
        setPincode(value);
    };

    const handleCheck = () => {
        if (pincode.length !== 6) {
            setStatusMessage("Please enter a valid 6-digit pincode!");
            setAnimationKey(prev => prev + 1);
            return;
        }
        setIsChecking(true);
    };

    const handleSavePincode = async () => {
        if (pincode.length !== 6) {
            setStatusMessage("Please enter a valid 6-digit pincode!");
            setAnimationKey(prev => prev + 1);
            return;
        }
        if (!data?.status) {
            setStatusMessage(data?.message || "Delivery is not available for this pincode.");
            setAnimationKey(prev => prev + 1);
            return;
        }


        // Use context to update pincode (this will update everywhere)
        await updatePincode(pincode, {
            serviceable: data?.status || false,
            message: data?.status ?
                "Available for shipping" :
                "Not available for shipping",
            pincode: pincode,
            checkedAt: new Date().toISOString()
        });

        setShowUpdateForm(false);
        setStatusMessage(`Pincode ${pincode} saved successfully!`);
        setAnimationKey(prev => prev + 1);
    };

    const handleUpdateClick = () => {
        setShowUpdateForm(true);
        setPincode(currentPincode || "");
        setStatusMessage("");
    };

    const handleCancelUpdate = () => {
        setShowUpdateForm(false);
        setPincode(currentPincode || "");
        setStatusMessage("");
    };

    // Handle API response
    useEffect(() => {
        if (!pincode || pincode.length !== 6 || !isChecking) return;

        if (error) {
            setStatusMessage("Error checking pincode. Please try again.");
            setAnimationKey(prev => prev + 1);
            setIsChecking(false);
            return;
        }

        if (data) {
            const message = data.status ?
                `Available for shipping to ${pincode}` :
                `Not available for shipping to ${pincode}`;
            setStatusMessage(message);
            setAnimationKey(prev => prev + 1);
            setIsChecking(false);
        }
    }, [data, error, pincode, isChecking]);

    // Get animation classes based on status
    const getStatusAnimation = () => {
        if (!statusMessage) return "";

        if (error || pincode.length !== 6) {
            return "animate__animated animate__headShake";
        }

        if (data || statusMessage.includes("saved successfully")) {
            return "animate__animated animate__fadeIn";
        }

        return "animate__animated animate__fadeIn";
    };

    // When we already have pincode data and not showing update form
    if (currentPincode && !showUpdateForm) {
        // Use API data if available, otherwise use stored data
        const isServiceable = data?.status ?? currentPincodeData?.serviceable;

        return (
            <div className="flex flex-col font-sans animate__animated animate__fadeIn">
             

                <div className="flex items-center justify-between gap-3 rounded-xl bg-[linear-gradient(100deg,color-mix(in_srgb,var(--color-primary)_10%,white),color-mix(in_srgb,var(--color-success)_10%,white))] px-4 py-3">
                    <div>
                        <div className="text-[0.9375rem] font-medium text-black">Delivery to {currentPincode}</div>
                        {isServiceable ? (
                            <div className="mt-0.5 text-xs font-semibold text-success">
                                ✓ Available for shipping
                            </div>
                        ) : (
                            <div className="mt-0.5 text-xs font-semibold text-destructive">
                                Not available for shipping
                            </div>
                        )}
                    </div>
                    <button
                        onClick={handleUpdateClick}
                        className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-white"
                    >
                        Change
                    </button>
                </div>
            </div>
        );
    }

    // Render the pincode input form (for new users or when updating)
    return (
        <div className="flex flex-col">
            <label className="mb-2 text-sm font-medium text-black">
                {currentPincode ? "Update Your Delivery Pincode" : "Check Availability of Your Pincode"}
            </label>

            <div className="mb-2 flex overflow-hidden rounded-control border border-black/15 bg-white focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/25">
                <input
                    type="text"
                    value={pincode}
                    onChange={handleChange}
                    placeholder="Enter 6-digit pincode"
                    inputMode="numeric"
                    className={`h-11 min-w-0 flex-1 border-0 bg-transparent px-3.5 text-sm text-black outline-none placeholder:font-light placeholder:text-black/40 ${pincode.length !== 6 && statusMessage ? 'animate__animated animate__headShake' : ''}`}
                />
                <button
                    onClick={handleCheck}
                    disabled={loading}
                    className="m-1 cursor-pointer rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? "Checking..." : "Check"}
                </button>
            </div>

            {showUpdateForm && (
                <div className="flex gap-2 mb-3">
                    <button
                        onClick={handleCancelUpdate}
                        className="h-9 cursor-pointer rounded-control border border-black/15 bg-white px-4 text-sm font-medium text-black transition-colors hover:bg-black/5"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSavePincode}
                        disabled={!data?.status || loading || isChecking}
                        className="h-9 cursor-pointer rounded-control bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Save & Update
                    </button>
                </div>
            )}

            {/* Status messages */}
            {pincode.length === 6 && statusMessage && (
                <div
                    key={animationKey}
                    className={`flex items-center rounded-lg px-3 py-2 text-sm ${statusMessage.includes("Available") || statusMessage.includes("saved successfully") ? "bg-success/10" : "bg-destructive-soft"
                        } ${getStatusAnimation()}`}
                >
                    <span
                        className={`font-medium ${statusMessage.includes("Available") || statusMessage.includes("saved successfully") ? "text-success" : "text-destructive"}`}
                    >
                        {statusMessage}
                    </span>
                </div>
            )}

            {pincode.length !== 6 && statusMessage && (
                <div
                    key={animationKey}
                    className="flex items-center rounded-lg bg-destructive-soft px-3 py-2 text-sm animate__animated animate__headShake"
                >
                    <span className="font-medium text-destructive">
                        {statusMessage}
                    </span>
                </div>
            )}

            {/* Only show save option after successful check (for new users) */}
            {data && !currentPincode && !showUpdateForm && data.status && (
                <button
                    onClick={handleSavePincode}
                    className="mt-3 h-10 cursor-pointer rounded-control bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                    ✓ Save this pincode for future
                </button>
            )}
        </div>
    );
}

export default PincodeChecker;