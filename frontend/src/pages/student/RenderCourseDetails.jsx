import { getPurchasedCourse } from "@/api/coursePurchaseApi";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import CourseDetails from "./CourseDetails";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const RenderCourseDetails = () => {
  const { id } = useParams();
  const authUserId = useSelector((state) => state.auth.user?._id);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["courseDetails", authUserId || "guest", id],
    queryFn: () => getPurchasedCourse(id),
    enabled: Boolean(id),
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="animate-spin h-6 w-6 text-primary" />
        <p className="text-sm font-medium">Loading course details...</p>
      </div>
    );
  }

  if (isError || !data?.course) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Course not found
        </h2>
        <p className="text-sm text-muted-foreground">
          {error?.message || "We could not load the details for this course."}
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link to="/course/search-courses">Browse courses</Link>
        </Button>
      </div>
    );
  }

  return (
    <CourseDetails
      course={data.course}
      purchased={Boolean(data.purchased)}
      id={id}
    />
  );
};

export default RenderCourseDetails;
