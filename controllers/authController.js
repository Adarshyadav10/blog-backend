import authModel from "../modles/authModel.js";
import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import dotenv from "dotenv";
import { SendEmailCommand } from "@aws-sdk/client-ses";
import ses from "../config/aws.js";

dotenv.config();

class AuthController {
  // ✅ User Registration
  static userRegistration = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const existingUser = await authModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    // 1️⃣ Save the new user first
    const newUser = await authModel.create({
      username,
      email,
      password: hashedPassword,
    });

    // 2️⃣ Generate JWT token after _id exists
    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email },
      process.env.JWT_SECRET_KEY,   // ✅ Use correct env variable name
      { expiresIn: "1h" }
    );

    // 3️⃣ Send welcome email via SES
    try {
      const emailParams = {
        Destination: { ToAddresses: [email] },
        Message: {
          Body: {
            Text: {
              Data: `Hi ${username},\n\nThank you for registering on our blog platform!\n\n- The Blog Team`,
            },
          },
          Subject: { Data: "Welcome to Our Blog!" },
        },
        Source: process.env.AWS_VERIFIED_EMAIL,
      };

      const sesCommand = new SendEmailCommand(emailParams);
      await ses.send(sesCommand);
      console.log("✅ SES email sent successfully.");
    } catch (sesError) {
      console.error("⚠️ Failed to send SES email:", sesError.message);
    }

    // 4️⃣ Final response
    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: newUser._id,
        name: newUser.username,
        email: newUser.email,
      },
    });

  } catch (error) {
    console.error("❌ Registration error:", error.message);
    res.status(500).json({ message: "Error registering user" });
  }
};

  

  // ✅ User Login
  static userLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
      const user = await authModel.findOne({ email });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const isMatch = await bcryptjs.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign(
  { userId: user._id, email: user.email },
  process.env.JWT_SECRET_KEY,
  { expiresIn: "7d" }
);


      res.status(200).json({
        message: "Login successful",
        token,
        
        user: {
       id: user._id,
        name: user.username,
        email: user.email
        }
      });

    } catch (error) {
      console.error("❌ Login error:", error.message);
      res.status(500).json({ message: "Error during login" });
    }
  };
}

export default AuthController;
