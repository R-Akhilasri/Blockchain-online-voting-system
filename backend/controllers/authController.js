const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
// LOGIN
// LOGIN
exports.loginUser = async (req, res) => {
  try {
    const { identity, password, role } = req.body;

    let user;

    if (role === "admin") {
  user = await User.findOne({
    $or: [
      { email: identity.toLowerCase() },
      { voterId: identity }
    ],
    role: "admin"
  });
} else {
      user = await User.findOne({
        $or: [
          { voterId: identity },
          { aadhaar: identity },
          { email: identity.toLowerCase() }
        ],
        role: "voter"
      });
    }

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    // const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password"
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      role: user.role,
      user:user
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// REGISTER


exports.registerUser = async (req, res) => {
  try {

    console.log("REGISTER BODY:", req.body);

    const { name, email, password, role, dob, identity } = req.body;

    if (!name || !email || !password || !dob || !identity) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    let aadhaar = null;
    let voterId = null;

    if (/^[0-9]{12}$/.test(identity)) {
      
      aadhaar = identity;
    } else {
      voterId = identity;
    }

    // ✅ FIXED QUERY
    let query = [
      { email: email.toLowerCase() }
    ];

    if (aadhaar) {
      query.push({ aadhaar });
    }

    if (voterId) {
      query.push({ voterId });
    }

    const existingUser = await User.findOne({
      $or: query
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const user = new User({
      name,
      email: email.toLowerCase(),
      password,
      role: role || "voter",
      dob,
      ...(aadhaar && { aadhaar }),
  ...(voterId && { voterId })
    });

    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      message: "Registration successful",
      token,
      role: user.role
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message
    });

  }
};