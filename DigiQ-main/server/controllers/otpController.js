import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import { sendOTP } from "../utils/twilioService.js";

let otpStore = {};

export const requestOTP = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ message: "Phone is required" });

    const otp = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP
    otpStore[phone] = otp; // store in memory temporarily

    await sendOTP(phone, otp); // Twilio sends SMS

    res.status(200).json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

export const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    // 1️⃣ Check if OTP is valid
    if (!otpStore[phone] || otpStore[phone] !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    // 2️⃣ OTP verified — remove it from memory
    delete otpStore[phone];

    // 3️⃣ Find existing user by phone (user must already exist)
    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No user found with this phone number. Please register first.",
      });
    }

    // 4️⃣ Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 5️⃣ Send response
    res.status(200).json({
      success: true,
      message: "OTP verified successfully!",
      token,
      user,
    });

  } catch (error) {
    console.error("OTP verification error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during OTP verification",
      error: error.message,
    });
  }
};
