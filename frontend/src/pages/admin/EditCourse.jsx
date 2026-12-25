import {
  deleteCourse,
  editCourses,
  fetchSingleCourse,
  publishCourse,
} from "@/api/courseApi";
import { CategoryDropDown } from "@/components/CategoryDropDown";
import CourseLevel from "@/components/CourseLevel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Trash2, Video } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const EditCourse = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [courseImage, setCourseImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [priceError, setPriceError] = useState("");

  const [courseData, setCourseData] = useState({
    courseTitle: "",
    subtitle: "",
    description: "",
    category: "",
    courseLevel: "",
    coursePrice: "",
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["course", id],
    queryFn: () => fetchSingleCourse(id),
    enabled: Boolean(id),
  });

  useEffect(() => {
    if (data?.course) {
      const fetched = data.course;
      setCourseData({
        courseTitle: fetched.courseTitle || "",
        subtitle: fetched.subtitle || "",
        description: fetched.description || "",
        category: fetched.category || "",
        courseLevel: fetched.courseLevel || "",
        coursePrice: fetched.coursePrice ?? "",
      });
      setImagePreview(fetched.courseImage || "");
    }
  }, [data]);

  useEffect(() => {
    if (!courseImage) return;
    const url = URL.createObjectURL(courseImage);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [courseImage]);

  const editCourseMutation = useMutation({
    mutationFn: ({ formData, id }) => editCourses(formData, id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["instructorCourses"] });
      queryClient.invalidateQueries({ queryKey: ["course", id] });
      toast.success(res?.message || "Course updated successfully");
      navigate("/admin/courses");
    },
    onError: (err) => toast.error(err?.message || "Failed to update course"),
  });

  const publishCourseMutation = useMutation({
    mutationFn: ({ id, isPublished }) => publishCourse({ id, isPublished }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["instructorCourses"] });
      refetch();
      toast.success(res?.message || "Publish status updated");
    },
    onError: (err) =>
      toast.error(err?.message || "Failed to update publish status"),
  });

  const deleteCourseMutation = useMutation({
    mutationFn: () => deleteCourse(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["instructorCourses"] });
      toast.success(res?.message || "Course deleted");
      navigate("/admin/courses");
    },
    onError: (err) => toast.error(err?.message || "Failed to delete course"),
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCourseData((prev) => ({ ...prev, [name]: value }));

    if (name === "coursePrice") {
      const num = Number(value);
      if (value === "" || Number.isNaN(num) || num <= 0) {
        setPriceError("Price must be greater than 0");
      } else {
        setPriceError("");
      }
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const priceNum = Number(courseData.coursePrice);
    if (!courseData.courseTitle.trim()) {
      return toast.error("Course title is required");
    }
    if (courseData.description.trim().length < 30) {
      return toast.error("Description must be at least 30 characters");
    }
    if (!courseData.category) return toast.error("Category is required");
    if (!courseData.courseLevel) return toast.error("Course level is required");
    if (courseData.coursePrice === "" || Number.isNaN(priceNum) || priceNum <= 0) {
      return toast.error("A valid course price is required");
    }

    const formData = new FormData();
    formData.append(
      "courseData",
      JSON.stringify({ ...courseData, coursePrice: priceNum })
    );
    if (courseImage) {
      formData.append("courseImage", courseImage);
    }

    editCourseMutation.mutate({ formData, id });
  };

  const handleTogglePublish = () => {
    const currentlyPublished = Boolean(data?.course?.isPublished);
    if (!currentlyPublished && (data?.course?.lectures?.length || 0) === 0) {
      return toast.error("Add at least one lecture before publishing");
    }
    publishCourseMutation.mutate({ id, isPublished: !currentlyPublished });
  };

  if (isLoading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span className="text-sm font-medium">Loading course...</span>
      </div>
    );
  }

  if (isError || !data?.course) {
    return (
      <div className="py-20 text-center space-y-3">
        <p className="text-sm font-medium text-foreground">Course not found</p>
        <Button variant="outline" size="sm" asChild>
          <Link to="/admin/courses">Back to courses</Link>
        </Button>
      </div>
    );
  }

  const course = data.course;

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b">
        <div className="space-y-1">
          <Link
            to="/admin/courses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to courses
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Edit course
            </h1>
            <Badge variant={course.isPublished ? "secondary" : "outline"}>
              {course.isPublished ? "Published" : "Draft"}
            </Badge>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(`/admin/courses/${id}/lecture`)}
          className="w-fit"
        >
          <Video className="h-4 w-4 mr-1.5" />
          Manage lectures ({course.lectures?.length || 0})
        </Button>
      </div>

      {/* Status & Danger actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
        <div className="text-sm">
          <p className="font-medium text-foreground">
            {course.isPublished
              ? "This course is live for students."
              : "This course is currently a draft."}
          </p>
          <p className="text-xs text-muted-foreground">
            {course.lectures?.length || 0} lecture
            {(course.lectures?.length || 0) === 1 ? "" : "s"} attached
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleTogglePublish}
            disabled={publishCourseMutation.isPending}
          >
            {publishCourseMutation.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                Updating...
              </>
            ) : course.isPublished ? (
              "Unpublish"
            ) : (
              "Publish"
            )}
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                Delete
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete course?</DialogTitle>
                <DialogDescription>
                  This will permanently remove &quot;{course.courseTitle}&quot;.
                  This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline" size="sm">
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deleteCourseMutation.isPending}
                  onClick={() => deleteCourseMutation.mutate()}
                >
                  {deleteCourseMutation.isPending ? "Deleting..." : "Delete course"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleFormSubmit}
        className="rounded-lg border bg-card p-6 space-y-5"
      >
        <div className="space-y-1.5">
          <Label htmlFor="edit-title">Course title</Label>
          <Input
            id="edit-title"
            placeholder="Enter course title"
            name="courseTitle"
            value={courseData.courseTitle}
            onChange={handleInputChange}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-subtitle">Subtitle</Label>
          <Input
            id="edit-subtitle"
            placeholder="Short summary shown under the title"
            name="subtitle"
            value={courseData.subtitle}
            onChange={handleInputChange}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-description">Description</Label>
          <textarea
            id="edit-description"
            rows={4}
            name="description"
            value={courseData.description}
            onChange={handleInputChange}
            placeholder="Enter a detailed description (minimum 30 characters)"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Category</Label>
            <CategoryDropDown
              value={courseData.category}
              onChange={(val) =>
                setCourseData((prev) => ({ ...prev, category: val }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Course level</Label>
            <CourseLevel
              value={courseData.courseLevel}
              onChange={(val) =>
                setCourseData((prev) => ({ ...prev, courseLevel: val }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-price">Price (₹)</Label>
            <Input
              id="edit-price"
              type="number"
              name="coursePrice"
              placeholder="e.g., 999"
              value={courseData.coursePrice}
              onChange={handleInputChange}
              className={priceError ? "border-destructive" : ""}
            />
            {priceError && (
              <p className="text-xs text-destructive">{priceError}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-image">Thumbnail image (optional to replace)</Label>
          {imagePreview && (
            <div className="w-56 aspect-video rounded-md overflow-hidden border bg-muted">
              <img
                src={imagePreview}
                alt="Course thumbnail preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <Input
            id="edit-image"
            type="file"
            accept="image/*"
            onChange={(e) => setCourseImage(e.target.files?.[0] || null)}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/admin/courses")}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={editCourseMutation.isPending}>
            {editCourseMutation.isPending ? (
              <>
                <Loader2 className="animate-spin w-4 h-4 mr-2" />
                Saving...
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditCourse;
