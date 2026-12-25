import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { getAllCourses } from "@/api/courseApi";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils";
import { ArrowRight, Plus } from "lucide-react";

const Dashboard = () => {
  const authUserId = useSelector((state) => state.auth.user?._id);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["instructorCourses", authUserId],
    queryFn: getAllCourses,
    enabled: Boolean(authUserId),
  });

  const courses = data?.courses || [];
  const publishedCount = courses.filter((c) => c.isPublished).length;
  const totalEnrolled = courses.reduce(
    (sum, c) => sum + (c.enrolledStudents?.length || 0),
    0
  );
  const totalLectures = courses.reduce(
    (sum, c) => sum + (c.lectures?.length || 0),
    0
  );

  const summaryItems = [
    { label: "Total courses", value: courses.length },
    { label: "Published", value: publishedCount },
    { label: "Total lectures", value: totalLectures },
    { label: "Enrolled students", value: totalEnrolled },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Instructor overview
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Summary of your created courses and student enrollments.
          </p>
        </div>
        <Button size="sm" asChild className="w-fit">
          <Link to="/admin/courses/create-course">
            <Plus className="h-4 w-4 mr-1.5" />
            New course
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-lg border bg-card p-8 text-center space-y-3">
          <p className="text-sm text-foreground font-medium">
            Could not load instructor overview
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {summaryItems.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border bg-card p-5 space-y-1"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </p>
                <p className="text-2xl font-semibold tracking-tight text-foreground">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                Your courses
              </h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/admin/courses">
                  Manage all
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>

            {courses.length === 0 ? (
              <div className="rounded-lg border bg-card p-10 text-center space-y-3">
                <p className="text-sm font-medium text-foreground">
                  You haven&apos;t created any courses yet
                </p>
                <p className="text-sm text-muted-foreground">
                  Create your first course and start uploading lectures.
                </p>
                <Button size="sm" asChild>
                  <Link to="/admin/courses/create-course">Create course</Link>
                </Button>
              </div>
            ) : (
              <div className="rounded-lg border bg-card divide-y overflow-hidden">
                {courses.slice(0, 6).map((course) => (
                  <div
                    key={course._id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-16 aspect-video rounded bg-muted overflow-hidden shrink-0">
                        {course.courseImage && (
                          <img
                            src={course.courseImage}
                            alt={course.courseTitle}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {course.courseTitle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {course.lectures?.length || 0} lectures ·{" "}
                          {course.enrolledStudents?.length || 0} students ·{" "}
                          {formatPrice(course.coursePrice)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant={course.isPublished ? "secondary" : "outline"}
                        className="text-xs"
                      >
                        {course.isPublished ? "Published" : "Draft"}
                      </Badge>
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/admin/courses/${course._id}`}>Edit</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default Dashboard;
