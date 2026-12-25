import { delLecture, editLecture, getEditingLecture } from "@/api/courseApi";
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
import { Switch } from "@/components/ui/switch";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

export const EditLecture = () => {
  const { id, lectureId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [lectureTitle, setLectureTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [isVideoFree, setVideoFree] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { data, isLoading: isFetching } = useQuery({
    queryKey: ["lectureData", id, lectureId],
    queryFn: () => getEditingLecture({ id, lectureId }),
  });

  useEffect(() => {
    if (data?.lecture) {
      setDescription(data.lecture.description || "");
      setLectureTitle(data.lecture.lectureTitle || "");
      setVideoFree(Boolean(data.lecture.isFree));
    }
  }, [data]);

  const updatesLecturesMutation = useMutation({
    mutationFn: ({ id, lectureId, formData, onUploadProgress }) =>
      editLecture({ id, lectureId, formData, onUploadProgress }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courseLectures", id] });
      queryClient.invalidateQueries({ queryKey: ["course", id] });
      queryClient.invalidateQueries({ queryKey: ["lectureData", id, lectureId] });
      toast.success("Lecture updated successfully");
      setUploadProgress(0);
      navigate(`/admin/courses/${id}/lecture`);
    },
    onError: (error) => {
      toast.error(
        error?.message || error?.response?.data?.message || "Failed to update lecture"
      );
      setUploadProgress(0);
    },
  });

  const deleteLectureMutation = useMutation({
    mutationFn: () => delLecture({ id, lectureId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courseLectures", id] });
      queryClient.invalidateQueries({ queryKey: ["course", id] });
      queryClient.invalidateQueries({ queryKey: ["instructorCourses"] });
      toast.success("Lecture deleted successfully");
      navigate(`/admin/courses/${id}/lecture`);
    },
    onError: (error) => {
      toast.error(
        error?.message || error?.response?.data?.message || "Failed to delete lecture"
      );
    },
  });

  const handleUpdateLecture = (e) => {
    e.preventDefault();
    if (!lectureTitle.trim()) {
      toast.error("Lecture title is required");
      return;
    }

    const formData = new FormData();
    formData.append("lectureTitle", lectureTitle.trim());
    formData.append("description", description);
    if (videoFile) {
      formData.append("videoFile", videoFile);
    }
    formData.append("isVideoFree", isVideoFree);

    updatesLecturesMutation.mutate({
      id,
      lectureId,
      formData,
      onUploadProgress: (e) => {
        if (videoFile && e.total) {
          setUploadProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    });
  };

  if (isFetching) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span className="text-sm font-medium">Loading lecture...</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b">
        <div className="space-y-1">
          <Link
            to={`/admin/courses/${id}/lecture`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to lectures
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Edit lecture
          </h1>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="destructive" size="sm" className="w-fit">
              <Trash2 className="h-3.5 w-3.5 mr-1.5" />
              Delete lecture
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete this lecture?</DialogTitle>
              <DialogDescription>
                The lecture and its uploaded video will be permanently removed.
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
                disabled={deleteLectureMutation.isPending}
                onClick={() => deleteLectureMutation.mutate()}
              >
                {deleteLectureMutation.isPending ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <form
        onSubmit={handleUpdateLecture}
        className="rounded-lg border bg-card p-6 space-y-5"
      >
        <div className="space-y-1.5">
          <Label htmlFor="lecture-title">Lecture title</Label>
          <Input
            id="lecture-title"
            type="text"
            placeholder="Enter lecture title"
            value={lectureTitle}
            onChange={(e) => setLectureTitle(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lecture-description">Description</Label>
          <textarea
            id="lecture-description"
            rows={4}
            placeholder="Optional notes or summary for this lecture"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lecture-video">
            Video file {data?.lecture?.videoUrl ? "(optional to replace)" : ""}
          </Label>
          {data?.lecture?.videoUrl && !videoFile && (
            <div className="aspect-video w-full max-w-md rounded-md overflow-hidden border bg-black">
              <video
                controls
                src={data.lecture.videoUrl}
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <Input
            id="lecture-video"
            type="file"
            accept="video/*"
            onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
          />
        </div>

        <div className="flex items-center justify-between rounded-md border p-3.5 bg-muted/30">
          <div>
            <Label htmlFor="isVideoFree" className="text-sm font-medium">
              Free preview
            </Label>
            <p className="text-xs text-muted-foreground">
              Allow non-enrolled visitors to preview this lecture.
            </p>
          </div>
          <Switch
            id="isVideoFree"
            checked={isVideoFree}
            onCheckedChange={setVideoFree}
          />
        </div>

        {uploadProgress > 0 && (
          <div className="space-y-1.5">
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <div
                className="bg-primary h-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {uploadProgress}% uploaded
            </p>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(`/admin/courses/${id}/lecture`)}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={updatesLecturesMutation.isPending}>
            {updatesLecturesMutation.isPending ? (
              <>
                <Loader2 className="animate-spin h-4 w-4 mr-2" />
                Saving...
              </>
            ) : (
              "Save lecture"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};
