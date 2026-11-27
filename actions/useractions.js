"use server";

import Razorpay from "razorpay";
import { getServerSession } from "next-auth";
import Payment from "@/models/Payment";
import connectDb from "@/db/connectDb";
import User from "@/models/User";
import { authOptions } from "@/lib/auth";

export const initiate = async (amount, to_username, paymentform) => {
  await connectDb();
  const user = await User.findOne({ username: to_username });
  if (!user || !user.razorpayid || !user.razorpaysecret) {
    throw new Error("Creator has not configured Razorpay credentials.");
  }

  const parsedAmount = Number.parseInt(amount, 10);
  if (!Number.isFinite(parsedAmount) || parsedAmount < 100) {
    throw new Error("Invalid payment amount.");
  }

  const instance = new Razorpay({
    key_id: user.razorpayid,
    key_secret: user.razorpaysecret,
  });

  const options = {
    amount: parsedAmount,
    currency: "INR",
  };

  const order = await instance.orders.create(options);

  await Payment.create({
    oid: order.id,
    amount: parsedAmount / 100,
    to_user: to_username,
    name: paymentform.name,
    message: paymentform.message,
  });

  return order;
};

export const fetchUser = async (username) => {
  await connectDb();
  const u = await User.findOne({ username }).select("-razorpaysecret");
  if (!u) {
    return null;
  }

  const raw = await User.findOne({ username }).select("razorpayid razorpaysecret").lean();
  const user = u.toObject({ flattenObjectIds: true });
  user.hasRazorpay = Boolean(raw?.razorpayid && raw?.razorpaysecret);
  user.hasRazorpaySecret = Boolean(raw?.razorpaysecret);
  return user;
};

export const fetchPayments = async (username) => {
  await connectDb();
  const p = await Payment.find({ to_user: username, done: true })
    .sort({ amount: -1 })
    .lean();
  return p.map((d) => ({
    ...d,
    _id: d._id?.toString(),
    createdAt: d.createdAt?.toISOString(),
    updatedAt: d.updatedAt?.toISOString(),
  }));
};

export const updateProfile = async (data, oldusername) => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return { error: "Unauthorized" };
  }

  await connectDb();
  const ndata = Object.fromEntries(data);

  const currentUser = await User.findOne({ email: session.user.email });
  if (!currentUser) {
    return { error: "User not found" };
  }

  const previousUsername = currentUser.username || oldusername;
  const nextUsername = (ndata.username || "").trim();
  if (!nextUsername) {
    return { error: "Username is required" };
  }

  if (previousUsername !== nextUsername) {
    const existing = await User.findOne({ username: nextUsername });
    if (existing) {
      return { error: "Username already exists" };
    }
  }

  const updateFields = {
    name: ndata.name ?? "",
    username: nextUsername,
    profilepic: ndata.profilepic ?? "",
    coverpic: ndata.coverpic ?? "",
    razorpayid: ndata.razorpayid ?? "",
    updatedAt: new Date(),
  };

  // Only update razorpaysecret if a new non-empty secret is provided
  if (ndata.razorpaysecret && ndata.razorpaysecret.trim() !== "") {
    updateFields.razorpaysecret = ndata.razorpaysecret.trim();
  }

  await User.updateOne({ email: session.user.email }, { $set: updateFields });

  if (previousUsername !== nextUsername) {
    await Payment.updateMany(
      { to_user: previousUsername },
      { to_user: nextUsername }
    );
  }

  return { success: true };
};
