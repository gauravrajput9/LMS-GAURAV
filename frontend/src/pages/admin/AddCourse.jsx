import { createCourse } from "@/api/courseApi";
import { CategoryDropDown } from "@/components/CategoryDropDown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const AddCourse = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [courseTitle, setCourseTitle] = useState("");
  const [category, setCategory] = useState("");
  const [courseImage, setCourseImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (!courseImage) {
      setImagePreview("");
      return;
    }
    const url = URL.createObjectURL(courseImage);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [courseImage]);

  const createCourseMutation = useMutation({
    mutationFn: createCourse,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["instructorCourses"] });
      toast.success(data?.message || "Course created successfully");
      navigate("/admin/courses");
    },
    onError: (error) => {
      toast.error(
        error?.message || error?.response?.data?.message || "Failed to create course"
      );
    },
  });

  const isLoading = createCourseMutation.isPending;

  const createCourseHandler = (e) => {
    e.preventDefault();
    if (!courseTitle.trim() || !category.trim() || !courseImage) {
      toast.error("Please provide a title, category, and thumbnail image");
      return;
    }
    const formData = new FormData();
    formData.append("courseTitle", courseTitle.trim());
    formData.append("category", category);
    formData.append("courseImage", courseImage);
    createCourseMutation.mutate(formData);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-1 pb-5 border-b">
        <Link
          to="/admin/courses"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to courses
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Create a new course
        </h1>
        <p className="text-sm text-muted-foreground">
          Start with basic details. You can add description, price, and lectures
          next.
        </p>
      </div>

      <form
        onSubmit={createCourseHandler}
        className="rounded-lg border bg-card p-6 space-y-5"
      >
        <div className="space-y-1.5">
          <Label htmlFor="courseTitle">Course title</Label>
          <Input
            id="courseTitle"
            type="text"
            placeholder="e.g., Full-Stack React & Node.js"
            value={courseTitle}
            onChange={(e) => setCourseTitle(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <CategoryDropDown value={category} onChange={setCategory} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="courseImage">Thumbnail image</Label>
          {imagePreview && (
            <div className="w-56 aspect-video rounded-md overflow-hidden border bg-muted">
              <img
                src={imagePreview}
                alt="Thumbnail preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <Input
            id="courseImage"
            type="file"
            onChange={(e) => setCourseImage(e.target.files?.[0] || null)}
            accept="image/*"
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
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="animate-spin h-4 w-4 mr-2" />
                Creating...
              </>
            ) : (
              "Create course"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddCourse;
