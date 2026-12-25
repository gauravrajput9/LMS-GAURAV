import React from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { loadUser } from "@/api/authApi";
import { getSingleCourseProgress } from "@/api/courseApi";
import MyLearningCards from "@/components/MyLearningCourseCards";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const MyLearning = () => {
  const authUser = useSelector((state) => state.auth.user);
  const authUserId = authUser?._id;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["currentUserProfile", authUserId],
    queryFn: loadUser,
    enabled: Boolean(authUserId),
    refetchOnMount: "always",
  });

  const user = data?.user || authUser;
  const enrolledCourses = (data?.user?.enrolledCourses || []).filter(
    (course) => course && course._id
  );

  const progressQueries = useQueries({
    queries: enrolledCourses.map((course) => ({
      queryKey: ["courseProgressSummary", authUserId, course._id],
      queryFn: () => getSingleCourseProgress(course._id),
      enabled: Boolean(authUserId && course._id),
    })),
  });

  const completedCoursesCount = progressQueries.filter(
    (q) => q.data?.totalLectures > 0 && q.data?.progress === 100
  ).length;

  const continueCourseIndex = progressQueries.findIndex(
    (q) => q.data && q.data.progress < 100
  );
  const continueCourse =
    enrolledCourses[continueCourseIndex >= 0 ? continueCourseIndex : 0];
  const continueProgress =
    progressQueries[continueCourseIndex >= 0 ? continueCourseIndex : 0]?.data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {user?.name ? `Welcome back, ${user.name}` : "My Learning"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {enrolledCourses.length > 0
              ? `${enrolledCourses.length} enrolled course${
                  enrolledCourses.length === 1 ? "" : "s"
                } · ${completedCoursesCount} completed`
              : "Pick up where you left off or explore something new."}
          </p>
        </div>

        <Button variant="outline" size="sm" asChild className="w-fit">
          <Link to="/course/search-courses">Explore courses</Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <MyLearningSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-lg border bg-card p-10 text-center space-y-3">
          <p className="text-sm font-medium text-foreground">
            Could not load your enrolled courses
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : enrolledCourses.length === 0 ? (
        <div className="rounded-lg border bg-card p-12 text-center space-y-3">
          <BookOpen className="h-8 w-8 text-muted-foreground mx-auto" />
          <h2 className="text-base font-semibold text-foreground">
            No enrolled courses yet
          </h2>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Browse the course catalog to find a topic you want to learn and
            track your progress here.
          </p>
          <Button size="sm" asChild className="mt-1">
            <Link to="/course/search-courses">Browse courses</Link>
          </Button>
        </div>
      ) : (
        <>
          {/* Continue Learning Highlight */}
          {continueCourse && (
            <section className="rounded-lg border bg-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center gap-5">
              <div className="w-full md:w-52 aspect-video rounded-md overflow-hidden bg-muted shrink-0">
                {continueCourse.courseImage && (
                  <img
                    src={continueCourse.courseImage}
                    alt={continueCourse.courseTitle}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-2.5">
                <p className="text-xs font-medium uppercase tracking-wider text-primary">
                  Continue learning
                </p>
                <h2 className="text-lg font-semibold text-foreground truncate">
                  {continueCourse.courseTitle}
                </h2>
                {continueProgress && (
                  <div className="space-y-1.5 max-w-md">
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${continueProgress.progress || 0}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {continueProgress.progress || 0}% completed (
                      {continueProgress.completedLectures || 0}/
                      {continueProgress.totalLectures || 0} lectures)
                    </p>
                  </div>
                )}
              </div>
              <Button asChild className="shrink-0 w-full md:w-auto">
                <Link to={`/courseProgress/${continueCourse._id}`}>
                  Resume course
                </Link>
              </Button>
            </section>
          )}

          {/* Enrolled Courses Grid */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">
              Enrolled courses
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {enrolledCourses.map((course, index) => (
                <MyLearningCards
                  key={course._id}
                  course={course}
                  progress={progressQueries[index]?.data}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default MyLearning;

const MyLearningSkeleton = () => {
  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-1.5 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
};
