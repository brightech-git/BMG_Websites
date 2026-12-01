import publicUrl from "../../../api/publicUrl";

export async function createRazorpayOrder(orderId) {
    const { data } = await publicUrl.post("/payment/razorpay/create-order", { orderId });
    return data;
}

export async function verifyRazorpayPayment(payment) {
    const { data } = await publicUrl.post("/payment/razorpay/verify", {
        razorpay_order_id: payment.razorpay_order_id,
        razorpay_payment_id: payment.razorpay_payment_id,
        razorpay_signature: payment.razorpay_signature,
    });
    return data;
}

export async function getRazorpayStatus(orderId) {
    const { data } = await publicUrl.get(
        `/payment/razorpay/status/${encodeURIComponent(orderId)}`
    );
    return data;
}
