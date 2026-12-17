const userModel = require("../model/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");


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

    const token = jwt.sign(
      {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
       process.env.JWT_SECRET
    );

    res.cookie("token", token, {
  httpOnly: false,  // ✅ frontend can read
  secure: true,
  sameSite: "none",
});

    return res.status(200).json({
      message: "Login successful",
      user: { name: user.name, email: user.email, role: user.role },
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

    
    const token = jwt.sign(
      {
        userId: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
       process.env.JWT_SECRET
    );

    res.cookie("token", token, {
  httpOnly: false,  // ✅ frontend can read
  secure: true,
  sameSite: "none",
});

    return res.status(201).json({
      message: "User registered successfully",
      user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
    });
  } catch (err) {
    return res.status(500).json({ message: "Error registering user", error: err.message });
  }
};
// controllers/auth.controller.js
const logoutController = (req, res) => {
  res.clearCookie("token", {
    httpOnly: false,   // consider setting true in production
    path: "/",
    secure: true,
    sameSite: "none",
  });
  return res.status(200).json({ message: "Logged out successfully" });
};



module.exports = { registerController, loginController,logoutController };
