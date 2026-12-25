import { createLecture, getCoursesLecture } from "@/api/courseApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDuration } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Edit2, Loader2, PlayCircle, Plus } from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const CreateLecture = () => {
  const [lectureTitle, setLectureTitle] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["courseLectures", id],
    queryFn: () => getCoursesLecture(id),
    staleTime: 1000 * 60 * 2,
  });

  const finalLectures = data?.lectures || [];

  const createLectureMutation = useMutation({
    mutationFn: ({ lectureTitle, id }) => createLecture({ lectureTitle, id }),
    onSuccess: () => {
      toast.success("Lecture created successfully");
      queryClient.invalidateQueries({ queryKey: ["courseLectures", id] });
      queryClient.invalidateQueries({ queryKey: ["course", id] });
      queryClient.invalidateQueries({ queryKey: ["instructorCourses"] });
      setLectureTitle("");
    },
    onError: (error) => {
      toast.error(
        error?.message || error?.response?.data?.message || "Failed to create lecture"
      );
    },
  });

  const lectureCreateHandler = (e) => {
    e.preventDefault();
    if (!lectureTitle.trim()) {
      toast.error("Please enter a lecture title");
      return;
    }
    createLectureMutation.mutate({ lectureTitle: lectureTitle.trim(), id });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-1 pb-5 border-b">
        <Link
          to={`/admin/courses/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to course
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Course lectures
        </h1>
        <p className="text-sm text-muted-foreground">
          Add lecture titles first, then edit each lecture to upload its video
          and preview settings.
        </p>
      </div>

      {/* Add lecture form */}
      <form
        onSubmit={lectureCreateHandler}
        className="rounded-lg border bg-card p-5 space-y-3"
      >
        <Label htmlFor="lectureTitle">New lecture title</Label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <Input
            id="lectureTitle"
            type="text"
            placeholder="e.g., Introduction to the course"
            value={lectureTitle}
            onChange={(e) => setLectureTitle(e.target.value)}
          />
          <Button
            type="submit"
            disabled={createLectureMutation.isPending}
            className="shrink-0"
          >
            {createLectureMutation.isPending ? (
              <>
                <Loader2 className="animate-spin h-4 w-4 mr-1.5" />
                Adding...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-1.5" />
                Add lecture
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Lecture list */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Curriculum</h2>
          <span className="text-xs text-muted-foreground">
            {finalLectures.length} lecture{finalLectures.length === 1 ? "" : "s"}
          </span>
        </div>

        {isLoading ? (
          <div className="py-10 flex items-center justify-center text-sm text-muted-foreground gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Loading lectures...
          </div>
        ) : finalLectures.length === 0 ? (
          <div className="rounded-lg border bg-card p-10 text-center text-sm text-muted-foreground">
            No lectures added yet. Create your first lecture above.
          </div>
        ) : (
          <ul className="rounded-lg border bg-card divide-y overflow-hidden">
            {finalLectures.map((lecture, idx) => (
              <li
                key={lecture._id}
                className="px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayCircle className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {idx + 1}. {lecture.lectureTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {lecture.videoUrl ? formatDuration(lecture.duration) : "No video uploaded"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {lecture.isFree && (
                    <Badge variant="outline" className="text-[10px]">
                      Free preview
                    </Badge>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      navigate(`/admin/courses/${id}/lecture/${lecture._id}`)
                    }
                  >
                    <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                    Edit
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default CreateLecture;
