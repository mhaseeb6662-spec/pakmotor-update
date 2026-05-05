const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User.model');

// ─── OTP GENERATE ────────────────────────────────────────────────────────────
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ─── EMAIL TRANSPORTER ───────────────────────────────────────────────────────
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// ─── SEND OTP EMAIL ──────────────────────────────────────────────────────────
const sendOtpEmail = async (email, otp, name) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS ||
      process.env.EMAIL_USER === 'your_email@gmail.com') {
    console.log(`\n📧 [EMAIL NOT CONFIGURED] OTP for ${email}: ${otp}\n`);
    return false;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Pak Motors" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Pak Motors - OTP Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
          <h2 style="color: #1d4ed8; margin-bottom: 8px;">Pak Motors</h2>
          <p style="color: #374151;">Hello <strong>${name || 'User'}</strong>,</p>
          <p style="color: #374151;">Apka OTP verification code yeh hai:</p>
          <div style="background: #eff6ff; border: 2px solid #1d4ed8; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
            <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #1d4ed8;">${otp}</span>
          </div>
          <p style="color: #6b7280; font-size: 14px;">Yeh code <strong>10 minutes</strong> mein expire ho jata hai.</p>
          <p style="color: #6b7280; font-size: 14px;">Agar aapne register nahi kiya toh is email ko ignore karein.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="color: #9ca3af; font-size: 12px;">Pak Motors Team</p>
        </div>
      `,
    });
    console.log(`✅ OTP email sent to ${email}`);
    return true;
  } catch (err) {
    console.error(`❌ Email send failed to ${email}:`, err.message);
    return false;
  }
};

// ─── REGISTER ────────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Naam, email aur password zaroori hain', data: null });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Yeh email pehle se registered hai', data: null });
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = await User.create({ name, email, password, otp, otpExpiry });

    // Email bhejo
    const emailSent = await sendOtpEmail(email, otp, name);

    // Hamesha console mein bhi print karo (backup)
    console.log(`\n📧 OTP for ${email}: ${otp}\n`);

    res.status(201).json({
      success: true,
      message: emailSent
        ? 'Registration ho gaya! Email mein OTP check karein'
        : 'Registration ho gaya! OTP console mein dekhen (email configure nahi)',
      data: {
        devCode: otp, // hamesha devCode bhejo taake fallback kaam kare
        emailSent,
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── VERIFY OTP ──────────────────────────────────────────────────────────────
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email aur OTP zaroori hain', data: null });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User nahi mila', data: null });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Galat OTP hai', data: null });
    }

    if (new Date() > user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'OTP expire ho gaya', data: null });
    }

    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    res.json({
      success: true,
      message: 'OTP verify ho gaya!',
      data: {
        token,
        userId: user._id,
        name: user.name,
        email: user.email,
        userInfo: { _id: user._id, name: user.name, email: user.email }
      }
    });
  } catch (error) {
    console.error('VerifyOtp error:', error);
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── RESEND OTP (agar user unverified hai) ───────────────────────────────────
exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email zaroori hai', data: null });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'User nahi mila', data: null });
    if (user.isVerified) return res.status(400).json({ success: false, message: 'User pehle se verified hai', data: null });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const emailSent = await sendOtpEmail(email, otp, user.name);
    console.log(`\n📧 RESEND OTP for ${email}: ${otp}\n`);

    res.json({
      success: true,
      message: emailSent ? 'OTP email bhej diya!' : 'OTP generate ho gaya (email configure nahi)',
      data: { devCode: otp, emailSent }
    });
  } catch (error) {
    console.error('ResendOtp error:', error);
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};

// ─── DELETE UNVERIFIED USER (fresh start ke liye) ────────────────────────────
exports.deleteUnverifiedUser = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email zaroori hai', data: null });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'User nahi mila', data: null });
    if (user.isVerified) return res.status(400).json({ success: false, message: 'Verified user delete nahi kar sakte', data: null });

    await User.deleteOne({ email });
    res.json({ success: true, message: 'Unverified user delete ho gaya, ab fresh register karo', data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email aur password zaroori hain', data: null });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email ya password galat hai', data: null });
    }

    if (!user.isVerified) {
      return res.status(401).json({ success: false, message: 'Pehle OTP verify karein', data: null });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email ya password galat hai', data: null });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    res.json({
      success: true,
      message: 'Login ho gaya!',
      data: {
        token,
        userId: user._id,
        name: user.name,
        email: user.email,
        userInfo: { _id: user._id, name: user.name, email: user.email }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error', data: error.message });
  }
};
