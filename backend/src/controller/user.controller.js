const userModel = require("../model/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { decodeToken } = require("../utils/authToken");

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  path: "/",
};

function signUserToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET
  );
}


const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const check = await bcrypt.compare(password, user.password);
    if (!check) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signUserToken(user);

    res.cookie("token", token, COOKIE_OPTIONS);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: { userId: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return res.status(500).json({ message: "Error logging in", error: err.message });
  }
};


const registerController = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    
    const hashedPassword = await bcrypt.hash(password, 10);

   
    const newUser = await userModel.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
    });

    
    const token = signUserToken(newUser);

    res.cookie("token", token, COOKIE_OPTIONS);

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: { userId: newUser._id, id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
    });
  } catch (err) {
    return res.status(500).json({ message: "Error registering user", error: err.message });
  }
};

const meController = (req, res) => {
  const decoded = decodeToken(req, res);
  if (!decoded) return;
  return res.status(200).json({
    user: {
      userId: decoded.userId?.toString(),
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
    },
  });
};

const logoutController = (req, res) => {
  res.clearCookie("token", COOKIE_OPTIONS);
  return res.status(200).json({ message: "Logged out successfully" });
};



module.exports = { registerController, loginController, meController, logoutController };
