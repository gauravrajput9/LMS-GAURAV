import { Course } from "../models/courses.models.js";
import { deleteOldImage, uploadFile } from "../utils/Cloudinary.js";
import { extractPublicId } from "../utils/ExtractPublicID.js";
import mongoose from "mongoose";

const CreateCourse = async (req, res) => {


  try {
    const { courseTitle, category } = req.body;
    const creator = req.user?._id.toString();

    const localCourseImage = req.file ? req.file?.filename : null;
    const filePath = `./public/temp/${localCourseImage}`;

    if (!courseTitle || !category || !localCourseImage) {
      return res.status(400).json({
        message: "Please Enter Title,Course and Course Image",
        success: false,
      });
    }

    const existing = await Course.findOne({ courseTitle });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Course already exists",
      });
    }

    const cloudinaryResponse = await uploadFile(filePath);
    const courseImage = cloudinaryResponse.secure_url;

    const course = await Course.create({
      courseTitle,
      category,
      courseImage,
      creator,
    });

    return res.status(200).json({
      message: "Course Created Successfully",
      course,
    });
  } catch (error) {
    console.log("Course Create Error: ", error);
    res.status(500).send("Internal Server Error");
  }
};

export const GetAllAdminCourses = async (req, res) => {
  try {
    const adminId = req.user?._id;

    const courses = await Course.find({ creator: adminId })
      .populate("lectures", "lectureTitle duration isFree")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Courses fetched successfully",
      courses,
    });
  } catch (error) {
    console.log("Courses fetch error: ", error);
    return res.status(500).json({ message: "Course fetch unsuccessful" });
  }
};

export const getSingleCourse = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid course ID" });
    }

    const course = await Course.findById(id)
      .populate("creator", "name photoUrl")
      .populate("lectures");
    if (!course) {
      return res.status(404).json({
        message: "Course not found",
        success: false,
      });
    }
    return res.status(200).json({
      message: "Course fetched successfully",
      course,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const editCourse = async (req, res) => {
  try {
    const filePath = req.file?.path;
    const data = req.body.courseData ? JSON.parse(req.body.courseData) : req.body;
    const {
      courseTitle,
      category,
      coursePrice,
      description,
      subtitle,
      courseLevel,
    } = data;
    const courseId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: "Invalid course ID" });
    }
    if (!courseTitle || courseTitle.trim().length === 0) {
      return res.status(400).json({ message: "Course title is required" });
    }
    if (!description || description.trim().length < 30) {
      return res
        .status(400)
        .json({ message: "Description must be at least 30 characters" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        message: "Course not found",
        success: false,
      });
    }

    if (
      course.creator?.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not authorized to edit this course",
        success: false,
      });
    }

    if (filePath) {
      if (course.courseImage) {
        const publicId = extractPublicId(course.courseImage);
        if (publicId) {
          await deleteOldImage(publicId);
        }
      }

      const cloudinaryResponse = await uploadFile(filePath);
      if (!cloudinaryResponse?.secure_url) {
        return res.status(500).json({
          message: "Failed to upload course image",
          success: false,
        });
      }
      course.courseImage = cloudinaryResponse.secure_url;
    }

    course.courseTitle = courseTitle.trim();
    course.description = description.trim();
    course.coursePrice = coursePrice;
    course.courseLevel = courseLevel;
    course.subtitle = subtitle;
    course.category = category;

    await course.save();

    return res.status(200).json({
      message: "Course updated successfully",
      course,
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to edit course",
      success: false,
    });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: "Invalid course ID" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found", success: false });
    }

    if (
      course.creator?.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this course", success: false });
    }

    if (course.courseImage) {
      const publicId = extractPublicId(course.courseImage);
      if (publicId) {
        await deleteOldImage(publicId);
      }
    }

    await Course.findByIdAndDelete(courseId);

    return res.status(200).json({
      message: "Course deleted successfully",
      success: true,
    });
  } catch (error) {
    console.log("Delete course error:", error);
    return res.status(500).json({
      message: "Failed to delete course",
      success: false,
    });
  }
};

export const getPublishedCourses = async (req, res) => {
  try {
    const courses = await Course.find({ isPublished: true }).populate({
      path: "creator",
      select: "name photoUrl"
    }).populate({
      path: "lectures",
      select: "-__v",
    });

    return res.status(200).json({
      courses,
      message: "Fetched course and the creator successfully"
    })

  } catch (error) {
    console.log("Get published course Error: ", error)
    return res.status(500).send("Internal Server error")
  }
}

 
export const getSearchedCourse = async (req, res) => {
  try {
    const { category, sortBy, query } = req.query;
    const conditions = [{ isPublished: true }];

    if (query && query.trim()) {
      const searchRegex = new RegExp(query.trim(), "i");
      conditions.push({
        $or: [
          { courseTitle: { $regex: searchRegex } },
          { subtitle: { $regex: searchRegex } },
          { description: { $regex: searchRegex } },
          { category: { $regex: searchRegex } },
        ],
      });
    }

    if (category && category.trim()) {
      const categories = category
        .split(",")
        .map((cat) => cat.trim())
        .filter(Boolean);
      if (categories.length > 0) {
        conditions.push({
          $or: categories.map((cat) => ({
            category: { $regex: new RegExp(cat, "i") },
          })),
        });
      }
    }

    const filter = conditions.length === 1 ? conditions[0] : { $and: conditions };

    const sort = {};
    if (sortBy === "low-to-high") sort.coursePrice = 1;
    if (sortBy === "high-to-low") sort.coursePrice = -1;

    const courses = await Course.find(filter)
      .populate("creator", "name photoUrl")
      .sort(sort);

    return res.status(200).json({ success: true, courses });
  } catch (error) {
    console.error("Course Search Error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getAllPublishedCourses = async (req, res) => {
  try {
    const courses = await Course.find({ isPublished: true }).populate({
      path: "creator",
      select: "name photoUrl",
    });
    return res.status(200).json({
      courses,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
export default CreateCourse;
