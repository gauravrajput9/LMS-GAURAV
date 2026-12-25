import jwt from "jsonwebtoken";
import { hashedPassword } from "../utils/HashPassword.js";
import verifyUser from "../validations/user.validations.js";
import { User } from "../models/user.models.js";
import { CoursePurchase } from "../models/purchaseCourse.model.js";
import { reconcilePendingPurchasesForUser } from "./coursePurchase.controller.js";
import { deleteOldImage, uploadFile } from "../utils/Cloudinary.js";
import { extractPublicId } from "../utils/ExtractPublicID.js";
import { getCookieOptions } from "../middlewares/isAuthenticated.middleware.js";

export const registerUser = async (req, res) => {
  try {
    const validationError = await verifyUser(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const { password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email already exists." });
    }

    const HashPassword = await hashedPassword(password);

    const user = await User.create({
      name,
      email,
      password: HashPassword,
    });

    const returnUser = user.toObject();
    delete returnUser.password;

    return res.status(201).json({
      message: "User registered successfully",
      user: returnUser,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "User with this email already exists." });
    }
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const rawEmail = typeof req.body.email === "string" ? req.body.email : "";
    const email = rawEmail.trim().toLowerCase();
    const { password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please enter email and password" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isValid = await user.isPasswordCorrect(password);
    if (!isValid) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = await user.getToken(user._id);

    const returnUser = user.toObject();
    delete returnUser.password;

    res.set("Cache-Control", "no-store");
    res.cookie("token", token, getCookieOptions());

    return res.status(200).json({
      message: "User login successful",
      user: returnUser,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getUser = async (req, res) => {
  try {
    const userId = req.user._id;

    // Reconcile any paid Stripe sessions whose webhook didn't reach the server
    await reconcilePendingPurchasesForUser(userId);

    // Ensure completed purchases are always reflected in User.enrolledCourses
    const completedPurchases = await CoursePurchase.find({
      userId,
      status: "completed",
    }).select("courseId");

    if (completedPurchases.length > 0) {
      const purchasedCourseIds = completedPurchases.map((p) => p.courseId);
      await User.findByIdAndUpdate(userId, {
        $addToSet: { enrolledCourses: { $each: purchasedCourseIds } },
      });
    }

    const user = await User.findById(userId)
      .select("-password")
      .populate({
        path: "enrolledCourses",
        populate: {
          path: "creator",
          select: "name photoUrl",
        },
      });

    if (!user) {
      return res.status(401).json({
        message: "User not Found",
        success: false,
      });
    }

    res.set("Cache-Control", "no-store");
    return res.status(200).json({
      message: "user found",
      user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const checkAuth = async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(200).json({ authenticated: false, user: null });
    }

    const decodedToken = jwt.verify(token, process.env.DIGITAL_SIGNATURE_KEY);
    const user = decodedToken.user_id
      ? await User.findById(decodedToken.user_id).select("-password")
      : await User.findOne({ email: decodedToken.email }).select("-password");

    if (!user) {
      res.clearCookie("token", getCookieOptions());
      return res.status(200).json({ authenticated: false, user: null });
    }

    return res.status(200).json({ authenticated: true, user });
  } catch {
    res.clearCookie("token", getCookieOptions());
    return res.status(200).json({ authenticated: false, user: null });
  }
};

export const logoutUser = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    res.clearCookie("token", getCookieOptions());
    return res.status(200).json({ message: "User logged out successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const editUser = async (req, res) => {
  try {
    const trimmedName =
      typeof req.body.name === "string" ? req.body.name.trim() : "";
    const { email } = req.user;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    if (trimmedName && (trimmedName.length < 2 || trimmedName.length > 50)) {
      return res.status(400).json({
        message: "Name must be between 2 and 50 characters.",
        success: false,
      });
    }

    if (trimmedName) {
      user.name = trimmedName;
    }

    if (req.file?.path) {
      if (user.photoUrl) {
        const publicId = extractPublicId(user.photoUrl);
        if (publicId) {
          await deleteOldImage(publicId);
        }
      }

      const cloudinaryResponse = await uploadFile(req.file.path);
      if (!cloudinaryResponse?.secure_url) {
        return res.status(500).json({
          message: "Failed to upload profile image",
          success: false,
        });
      }
      user.photoUrl = cloudinaryResponse.secure_url;
    }

    await user.save();

    const returnUser = user.toObject();
    delete returnUser.password;

    return res.status(200).json({
      message: "Profile updated successfully",
      user: returnUser,
      success: true,
    });
  } catch (error) {
    console.log("Error from user update controller: ", error);
    return res.status(500).json({
      message: "Failed to update profile",
      success: false,
    });
  }
};
