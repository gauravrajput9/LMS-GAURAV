import { createCheckoutSession } from "@/api/coursePurchaseApi";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration, formatPrice, getInitials } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  Calendar,
  Loader2,
  Lock,
  PlayCircle,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const CourseDetails = ({ course, purchased, id }) => {
  const { lectures = [], creator = {} } = course || {};
  const [selectedLecture, setSelectedLecture] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const checkoutMutation = useMutation({
    mutationFn: ({ id }) => createCheckoutSession({ id }),
    onSuccess: (data) => {
      if (data?.url) {
        window.location.href = data.url;
      } else {
        toast.error(data?.message || "Could not start checkout session");
      }
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to start checkout");
    },
  });

  const handlePrimaryAction = () => {
    if (purchased) {
      navigate(`/courseProgress/${id}`);
      return;
    }
    if (!isAuthenticated) {
      toast.info("Please log in to enroll in this course");
      navigate("/login?tab=login", { state: { from: location } });
      return;
    }
    checkoutMutation.mutate({ id });
  };

  const handleSelectLecture = (lecture) => {
    if (lecture.isFree || purchased) {
      if (!lecture.videoUrl) {
        toast.error("Video is not uploaded for this lecture yet");
        return;
      }
      setSelectedLecture(lecture);
    } else {
      toast.error("This lecture is locked. Enroll to watch all lectures.");
    }
  };

  const freeCount = lectures.filter((l) => l.isFree).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <Link
        to="/course/search-courses"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to courses
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Course Header */}
          <div className="space-y-4 pb-8 border-b">
            <div className="flex flex-wrap items-center gap-2">
              {course.category && (
                <Badge variant="secondary" className="font-medium">
                  {course.category}
                </Badge>
              )}
              {course.courseLevel && (
                <Badge variant="outline" className="font-medium">
                  {course.courseLevel}
                </Badge>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground leading-tight">
              {course.courseTitle}
            </h1>

            {course.subtitle && (
              <p className="text-base text-muted-foreground leading-relaxed">
                {course.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Avatar className="h-7 w-7 border">
                  <AvatarImage
                    src={creator?.photoUrl || undefined}
                    alt={creator?.name || "Instructor"}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-[11px] bg-accent text-accent-foreground">
                    {getInitials(creator?.name)}
                  </AvatarFallback>
                </Avatar>
                <span>
                  Created by{" "}
                  <strong className="font-medium text-foreground">
                    {creator?.name || "Instructor"}
                  </strong>
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {course.enrolledStudents?.length || 0} enrolled
              </span>

              {course.updatedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  Updated {new Date(course.updatedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          {course.description && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-foreground">
                About this course
              </h2>
              <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed whitespace-pre-line">
                {course.description}
              </p>
            </section>
          )}

          {/* Curriculum */}
          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-lg font-semibold text-foreground">
                Course curriculum
              </h2>
              <span className="text-xs text-muted-foreground">
                {lectures.length} lecture{lectures.length === 1 ? "" : "s"}
                {freeCount > 0 ? ` · ${freeCount} free preview` : ""}
              </span>
            </div>

            {lectures.length > 0 ? (
              <div className="rounded-lg border bg-card divide-y overflow-hidden">
                {lectures.map((lecture, index) => {
                  const canWatch = Boolean(lecture.isFree || purchased);
                  const isActive = selectedLecture?._id === lecture._id;
                  return (
                    <button
                      type="button"
                      key={lecture._id}
                      onClick={() => handleSelectLecture(lecture)}
                      className={`w-full px-4 py-3.5 flex items-center justify-between gap-4 text-left transition-colors ${
                        isActive
                          ? "bg-accent/70"
                          : canWatch
                            ? "hover:bg-muted/60"
                            : "hover:bg-muted/40 opacity-85"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {canWatch ? (
                          <PlayCircle
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? "text-primary" : "text-primary/80"
                            }`}
                          />
                        ) : (
                          <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <span className="text-sm font-medium text-foreground truncate">
                          {index + 1}. {lecture.lectureTitle}
                        </span>
                        {lecture.isFree && !purchased && (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 text-primary border-primary/30 shrink-0"
                          >
                            Preview
                          </Badge>
                        )}
                      </div>

                      <span className="text-xs text-muted-foreground shrink-0">
                        {formatDuration(lecture.duration)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-lg border bg-card p-8 text-center text-sm text-muted-foreground">
                Lectures for this course have not been uploaded yet.
              </div>
            )}
          </section>
        </div>

        {/* Sticky Sidebar Card */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-lg border bg-card overflow-hidden shadow-sm">
            <div className="aspect-video w-full bg-muted overflow-hidden relative">
              {selectedLecture?.videoUrl ? (
                <video
                  key={selectedLecture.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-cover bg-black"
                  src={selectedLecture.videoUrl}
                />
              ) : course.courseImage ? (
                <img
                  src={course.courseImage}
                  alt={course.courseTitle}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                  No preview available
                </div>
              )}
            </div>

            <div className="p-5 space-y-4">
              {selectedLecture && (
                <p className="text-xs text-primary font-medium truncate">
                  Previewing: {selectedLecture.lectureTitle}
                </p>
              )}

              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-semibold tracking-tight text-foreground">
                  {formatPrice(course.coursePrice)}
                </span>
                {purchased && (
                  <Badge variant="secondary" className="text-xs font-medium">
                    Enrolled
                  </Badge>
                )}
              </div>

              <Button
                className="w-full h-10"
                onClick={handlePrimaryAction}
                disabled={checkoutMutation.isPending}
              >
                {checkoutMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Redirecting to checkout...
                  </>
                ) : purchased ? (
                  "Continue learning"
                ) : (
                  "Enroll now"
                )}
              </Button>

              <ul className="space-y-2 pt-3 border-t text-xs text-muted-foreground">
                <li className="flex items-center justify-between">
                  <span>Lectures</span>
                  <span className="font-medium text-foreground">
                    {lectures.length}
                  </span>
                </li>
                {course.courseLevel && (
                  <li className="flex items-center justify-between">
                    <span>Level</span>
                    <span className="font-medium text-foreground">
                      {course.courseLevel}
                    </span>
                  </li>
                )}
                {course.category && (
                  <li className="flex items-center justify-between">
                    <span>Category</span>
                    <span className="font-medium text-foreground">
                      {course.category}
                    </span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseDetails;
