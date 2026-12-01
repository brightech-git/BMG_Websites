import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CreditCard, LoaderCircle } from "lucide-react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getOrderById } from "../../orders/api/orderService";
import { createRazorpayOrder, verifyRazorpayPayment } from "../api/razorpayService";
import { formatCurrency } from "../../../utils/index.js";

export default function PaymentPage() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [phase, setPhase] = useState("ready");
    const [error, setError] = useState("");
    const busy = useRef(false);
    const checkoutRef = useRef(null);
    const mounted = useRef(false);
    const paymentReceived = useRef(false);
    const verificationRef = useRef(null);
    const order = useQuery({
        queryKey: ["payment-order", orderId],
        queryFn: () => getOrderById(orderId),
        enabled: Boolean(orderId),
    });
    const details = order.data?.order ?? order.data;

    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
            checkoutRef.current?.close();
        };
    }, []);

    function finishWithError(message) {
        busy.current = false;
        if (!mounted.current) return;
        setPhase("ready");
        setError(message);
    }

    function showResult() {
        if (!mounted.current) return;
        navigate(`/payment-success?orderId=${encodeURIComponent(orderId)}`, { replace: true });
    }

    async function verifyPayment() {
        setPhase("verifying");
        setError("");
        try {
            await verifyRazorpayPayment(verificationRef.current);
            showResult();
        } catch {
            finishWithError("We couldn’t verify the payment yet. Retry verification or check your order status.");
        }
    }

    async function startPayment() {
        if (busy.current) return;
        busy.current = true;
        setError("");

        if (verificationRef.current) {
            await verifyPayment();
            return;
        }
        if (!window.Razorpay) {
            finishWithError("Razorpay couldn’t load. Refresh the page and try again.");
            return;
        }

        setPhase("starting");
        try {
            const response = await createRazorpayOrder(orderId);
            if (!mounted.current) return;
            const options = response.checkoutOptions ?? {
                key: response.keyId,
                order_id: response.razorpayOrderId,
                amount: response.amount,
                currency: response.currency,
                name: response.name || "BMG Jewellers",
                prefill: {
                    name: response.customerName,
                    email: response.email,
                    contact: response.contact,
                },
            };
            if (!options.key || !options.order_id || !(Number(options.amount) > 0)) {
                throw new Error("Payment details were incomplete. Please try again.");
            }

            paymentReceived.current = false;
            const checkout = new window.Razorpay({
                ...options,
                theme: { ...options.theme, color: "#c2410c" },
                handler: async (payment) => {
                    paymentReceived.current = true;
                    verificationRef.current = payment;
                    await verifyPayment();
                },
                modal: {
                    ondismiss: () => {
                        if (paymentReceived.current) return;
                        finishWithError("The payment window was closed. You can reopen it to continue.");
                    },
                },
            });
            checkout.on("payment.failed", (event) => {
                if (!mounted.current || paymentReceived.current) return;
                setError(event.error?.description || "Payment was unsuccessful. You can try another method in Razorpay.");
            });
            checkoutRef.current = checkout;
            setPhase("checkout");
            checkout.open();
        } catch (failure) {
            finishWithError(failure?.response?.data?.error || failure.message || "Couldn’t start payment.");
        }
    }

    if (String(details?.paymentMode).toUpperCase() === "COD") {
        return <Navigate to={`/payment-success?orderId=${encodeURIComponent(orderId)}&mode=cod`} replace />;
    }
    if (String(details?.paymentStatus).toUpperCase() === "PAID") {
        return <Navigate to={`/payment-success?orderId=${encodeURIComponent(orderId)}`} replace />;
    }

    const processing = phase !== "ready";
    const unavailable = order.isPending || order.isError || !details;
    const buttonLabel = {
        ready: verificationRef.current ? "Retry verification" : "Pay with Razorpay",
        starting: "Preparing payment…",
        checkout: "Complete payment in Razorpay",
        verifying: "Verifying payment…",
    }[phase];

    return (
        <section className="bg-orange-50 px-4 py-8 sm:py-12">
            <div className="mx-auto max-w-lg rounded-2xl border border-orange-200 bg-white p-5 shadow-sm sm:p-8">
                <CreditCard size={30} className="mb-4 text-orange-700" aria-hidden="true" />
                <h1 className="mb-2 text-2xl font-bold">Complete your payment</h1>
                <p className="mb-5 text-sm !text-stone-600">
                    Choose UPI, card, or net banking in Razorpay.
                </p>
                <dl className="m-0 space-y-3 rounded-xl bg-orange-50 p-4">
                    <div>
                        <dt className="text-xs text-stone-600">Order reference</dt>
                        <dd className="m-0 break-words font-bold">#{orderId}</dd>
                    </div>
                    {details?.totalAmount != null && (
                        <div>
                            <dt className="text-xs text-stone-600">Order total</dt>
                            <dd className="m-0 text-2xl font-bold">{formatCurrency(details.totalAmount)}</dd>
                        </div>
                    )}
                </dl>
                {order.isPending && <p role="status" className="mt-4">Loading order…</p>}
                {order.isError && (
                    <button type="button" onClick={() => order.refetch()} className="mt-4 text-orange-700 underline">
                        Couldn’t load order. Try again
                    </button>
                )}
                {error && <p role="alert" className="mt-4 rounded-xl bg-orange-50 p-3 text-sm">{error}</p>}
                <button
                    type="button"
                    disabled={unavailable || processing}
                    onClick={startPayment}
                    className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-700 px-4 font-bold text-white hover:bg-orange-800 disabled:opacity-60"
                >
                    {processing && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}
                    {buttonLabel}
                </button>
                {verificationRef.current && (
                    <Link to={`/payment-success?orderId=${encodeURIComponent(orderId)}`} className="mt-3 block py-2 text-center font-bold text-orange-700">
                        Check order status
                    </Link>
                )}
                {!processing && (
                    <Link to="/account/orders" className="mt-3 flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-orange-700">
                        <ArrowLeft size={16} aria-hidden="true" /> My orders
                    </Link>
                )}
            </div>
        </section>
    );
}
