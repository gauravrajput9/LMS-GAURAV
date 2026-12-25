import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Loader2,
  PlayCircle,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import {
  getCourseProgress,
  markAsCompleted,
  markAsInCompleted,
  markLectureIncomplete,
  updateLectureProgress,
} from "@/api/courseProgressApi";
import { verifyCheckoutSession } from "@/api/coursePurchaseApi";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/utils";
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

export const CourseProgress = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const queryClient = useQueryClient();
  const authUserId = useSelector((state) => state.auth.user?._id);
  const [currentLecture, setCurrentLecture] = useState(null);
  const verifiedSessionRef = useRef(null);

  useEffect(() => {
    if (!sessionId || !authUserId) return;
    if (verifiedSessionRef.current === sessionId) return;
    verifiedSessionRef.current = sessionId;

    const confirmEnrollment = async () => {
      try {
        const res = await verifyCheckoutSession(sessionId);
        if (res?.verified) {
          toast.success(res.message || "Enrollment confirmed!");
          queryClient.invalidateQueries({
            queryKey: ["currentUserProfile", authUserId],
          });
          queryClient.invalidateQueries({
            queryKey: ["courseDetails", authUserId, id],
          });
          queryClient.invalidateQueries({
            queryKey: ["courseProgressSummary", authUserId, id],
          });
          queryClient.invalidateQueries({
            queryKey: ["courseProgress", authUserId, id],
          });
        }
      } catch (err) {
        toast.error(err?.message || "Could not verify payment session");
      } finally {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete("session_id");
        setSearchParams(nextParams, { replace: true });
      }
    };

    confirmEnrollment();
  }, [sessionId, authUserId, id, queryClient, searchParams, setSearchParams]);

  const { data, isError, error, refetch, isLoading } = useQuery({
    queryFn: () => getCourseProgress(id),
    queryKey: ["courseProgress", authUserId, id],
    enabled: Boolean(authUserId && id),
  });

  const courseDetails = data?.data?.courseDetails;
  const lectures = useMemo(
    () => courseDetails?.lectures || [],
    [courseDetails?.lectures]
  );
  const progress = Array.isArray(data?.data?.progress) ? data.data.progress : [];
  const completed = Boolean(data?.data?.completed);

  useEffect(() => {
    if (!currentLecture && lectures.length > 0) {
      setCurrentLecture(lectures[0]);
    }
  }, [currentLecture, lectures]);

  const updateLectureProgressMutation = useMutation({
    mutationFn: ({ id, lectureId }) => updateLectureProgress({ id, lectureId }),
    onSuccess: () => refetch(),
    onError: (err) => {
      toast.error(err?.message || "Failed to update lecture progress");
    },
  });

  const markCourseAsCompletedMutation = useMutation({
    mutationFn: (courseId) => markAsCompleted(courseId),
    onSuccess: () => {
      toast.success("Course marked as completed");
      refetch();
    },
    onError: (err) => {
      toast.error(err?.message || "Failed to mark course as completed");
    },
  });

  const handleLectureIncompleteMutation = useMutation({
    mutationFn: ({ lectureId, id }) => markLectureIncomplete({ lectureId, id }),
    onSuccess: () => {
      toast.success("Lecture marked as incomplete");
      refetch();
    },
    onError: (err) => {
      toast.error(err?.message || "Error updating lecture status");
    },
  });

  const courseIncompleteMutation = useMutation({
    mutationFn: (courseId) => markAsInCompleted(courseId),
    onSuccess: () => {
      toast.success("Course progress reset");
      refetch();
    },
    onError: (err) => {
      toast.error(err?.message || "Failed to reset course progress");
    },
  });

  const isLectureCompleted = (lectureId) =>
    progress.some((item) => item.lectureId === lectureId && item.viewed === true);

  const completedCount = lectures.filter((l) => isLectureCompleted(l._id)).length;
  const percentComplete =
    lectures.length > 0 ? Math.round((completedCount / lectures.length) * 100) : 0;

  const currentIndex = lectures.findIndex((l) => l._id === currentLecture?._id);
  const prevLecture = currentIndex > 0 ? lectures[currentIndex - 1] : null;
  const nextLecture =
    currentIndex >= 0 && currentIndex < lectures.length - 1
      ? lectures[currentIndex + 1]
      : null;

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span className="text-sm font-medium">Loading course player...</span>
      </div>
    );
  }

  if (isError || !courseDetails) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Unable to load course
        </h2>
        <p className="text-sm text-muted-foreground">
          {error?.message || "Something went wrong while loading this course."}
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link to="/my-learning">Back to My Learning</Link>
        </Button>
      </div>
    );
  }

  const currentIsCompleted = currentLecture
    ? isLectureCompleted(currentLecture._id)
    : false;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b">
        <div className="space-y-1 min-w-0">
          <Link
            to="/my-learning"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            My Learning
          </Link>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground truncate">
            {courseDetails.courseTitle}
          </h1>
          <div className="flex items-center gap-3 pt-1">
            <div className="w-40 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${percentComplete}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              {completedCount}/{lectures.length} completed ({percentComplete}%)
            </span>
          </div>
        </div>

        <div className="shrink-0">
          {completed ? (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <CheckCircle2 className="h-4 w-4 mr-1.5 text-primary" />
                  Completed — Reset
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Reset course progress?</DialogTitle>
                  <DialogDescription>
                    This will mark all lectures in this course as incomplete.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline" size="sm">
                      Cancel
                    </Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={courseIncompleteMutation.isPending}
                      onClick={() => courseIncompleteMutation.mutate(id)}
                    >
                      Reset progress
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ) : (
            <Button
              size="sm"
              disabled={
                markCourseAsCompletedMutation.isPending || lectures.length === 0
              }
              onClick={() => markCourseAsCompletedMutation.mutate(id)}
            >
              {markCourseAsCompletedMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-1.5" />
                  Mark course complete
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Main Workspace */}
      {lectures.length === 0 ? (
        <div className="rounded-lg border bg-card p-12 text-center text-sm text-muted-foreground">
          No lectures have been added to this course yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Player Column */}
          <section className="lg:col-span-2 space-y-4">
            <div className="aspect-video w-full rounded-lg border bg-black overflow-hidden">
              {currentLecture?.videoUrl ? (
                <video
                  key={currentLecture.videoUrl}
                  controls
                  className="w-full h-full object-contain"
                  src={currentLecture.videoUrl}
                  onPlay={() => {
                    if (currentLecture?._id && !currentIsCompleted) {
                      updateLectureProgressMutation.mutate({
                        id,
                        lectureId: currentLecture._id,
                      });
                    }
                  }}
                >
                  Your browser does not support the video tag.
                </video>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-400">
                  <PlayCircle className="h-10 w-10" />
                  <p className="text-sm">No video available for this lecture</p>
                </div>
              )}
            </div>

            <div className="rounded-lg border bg-card p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Lecture {currentIndex + 1} of {lectures.length}
                  </p>
                  <h2 className="text-lg font-semibold text-foreground mt-0.5">
                    {currentLecture?.lectureTitle}
                  </h2>
                </div>

                {currentLecture && (
                  <Button
                    variant={currentIsCompleted ? "outline" : "default"}
                    size="sm"
                    className="shrink-0"
                    disabled={
                      updateLectureProgressMutation.isPending ||
                      handleLectureIncompleteMutation.isPending
                    }
                    onClick={() => {
                      if (currentIsCompleted) {
                        handleLectureIncompleteMutation.mutate({
                          lectureId: currentLecture._id,
                          id,
                        });
                      } else {
                        updateLectureProgressMutation.mutate({
                          id,
                          lectureId: currentLecture._id,
                        });
                      }
                    }}
                  >
                    {currentIsCompleted ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-1.5 text-primary" />
                        Completed
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4 mr-1.5" />
                        Mark complete
                      </>
                    )}
                  </Button>
                )}
              </div>

              {currentLecture?.description && (
                <p className="text-sm text-muted-foreground leading-relaxed pt-3 border-t">
                  {currentLecture.description}
                </p>
              )}

              <div className="flex items-center justify-between pt-3 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!prevLecture}
                  onClick={() => prevLecture && setCurrentLecture(prevLecture)}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!nextLecture}
                  onClick={() => nextLecture && setCurrentLecture(nextLecture)}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </section>

          {/* Curriculum Sidebar */}
          <aside className="rounded-lg border bg-card overflow-hidden lg:sticky lg:top-24">
            <div className="px-4 py-3 border-b bg-muted/40 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Course content
              </h3>
              <span className="text-xs text-muted-foreground">
                {completedCount}/{lectures.length}
              </span>
            </div>

            <ul className="divide-y max-h-[70vh] overflow-y-auto">
              {lectures.map((lecture, idx) => {
                const isActive = currentLecture?._id === lecture._id;
                const isDone = isLectureCompleted(lecture._id);

                return (
                  <li key={lecture._id}>
                    <button
                      type="button"
                      onClick={() => setCurrentLecture(lecture)}
                      className={`w-full px-4 py-3 flex items-start gap-3 text-left transition-colors ${
                        isActive
                          ? "bg-accent border-l-2 border-l-primary"
                          : "hover:bg-muted/50"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm leading-snug ${
                            isActive
                              ? "font-semibold text-foreground"
                              : "font-medium text-foreground"
                          }`}
                        >
                          {idx + 1}. {lecture.lectureTitle}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {formatDuration(lecture.duration)}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CourseProgress;
