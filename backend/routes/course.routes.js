import express from "express";
import CreateCourse, {
  deleteCourse,
  editCourse,
  GetAllAdminCourses,
  getAllPublishedCourses,
  getPublishedCourses,
  getSearchedCourse,
  getSingleCourse,
} from "../controllers/course.controller.js";
import {
  authorizeRoles,
  isAuthenticated,
} from "../middlewares/isAuthenticated.middleware.js";
import { upload } from "../utils/Multer.js";
import {
  createLecture,
  deleteLecture,
  editLecture,
  getCourseLectures,
  getEditingLecture,
  handlePublish,
} from "../controllers/lecture.controller.js";
import { getUserCourseProgress } from "../controllers/trackProgressController.controller.js";

const courseRouter = express.Router();
const requireInstructor = [isAuthenticated, authorizeRoles("instructor", "admin")];

// Public catalog & search routes
courseRouter.route("/get-published").get(getPublishedCourses);
courseRouter.route("/get-all-published-courses").get(getAllPublishedCourses);
courseRouter.route("/search-courses").get(getSearchedCourse);
courseRouter.route("/get-single-course/:id").get(getSingleCourse);

// Student progress summary route
courseRouter
  .route("/get-user-course-progress/course/:id")
  .get(isAuthenticated, getUserCourseProgress);

// Instructor/admin protected course management routes
courseRouter
  .route("/create")
  .post(...requireInstructor, upload.single("courseImage"), CreateCourse);

courseRouter
  .route("/fetch-courses")
  .get(...requireInstructor, GetAllAdminCourses);

courseRouter
  .route("/edit-course/:id")
  .put(...requireInstructor, upload.single("courseImage"), editCourse);

courseRouter
  .route("/delete-course/:id")
  .delete(...requireInstructor, deleteCourse);

courseRouter
  .route("/:id/create-lecture")
  .post(...requireInstructor, createLecture);

courseRouter
  .route("/:id/lecture")
  .get(...requireInstructor, getCourseLectures);

courseRouter
  .route("/:id/lecture/:lectureId")
  .post(...requireInstructor, upload.single("videoFile"), editLecture)
  .get(...requireInstructor, getEditingLecture)
  .delete(...requireInstructor, deleteLecture);

courseRouter
  .route("/:id/publish")
  .put(...requireInstructor, handlePublish);

export default courseRouter;
