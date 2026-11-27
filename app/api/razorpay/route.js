import { NextResponse } from "next/server";
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils";
import Payment from "@/models/Payment";
import connectDb from "@/db/connectDb";
import User from "@/models/User";

export const POST = async (req) => {
  await connectDb();
  const formData = await req.formData();
  const body = Object.fromEntries(formData);

  const p = await Payment.findOne({ oid: body.razorpay_order_id });
  if (!p) {
    return NextResponse.json({ success: false, message: "Order Id not found" }, { status: 404 });
  }

  const user = await User.findOne({ username: p.to_user });
  if (!user || !user.razorpaysecret) {
    return NextResponse.json({ success: false, message: "Creator payment configuration not found" }, { status: 400 });
  }

  const isValid = validatePaymentVerification(
    { order_id: body.razorpay_order_id, payment_id: body.razorpay_payment_id },
    body.razorpay_signature,
    user.razorpaysecret
  );

  if (isValid) {
    const updatedPayment = await Payment.findOneAndUpdate(
      { oid: body.razorpay_order_id },
      { done: true, updatedAt: new Date() },
      { new: true }
    );
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_URL}/${updatedPayment.to_user}?paymentdone=true`);
  }

  return NextResponse.json({ success: false, message: "Payment Verification Failed" }, { status: 400 });
};
