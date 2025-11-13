import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  IAnnouncement,
  IUpdateAnnouncement,
} from "@/models/adminModels/IAnnouncement";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminApi } from "@/services/axiosInstance";

interface UpdateAnnouncementDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  announcement: IAnnouncement | null;
}

const UpdateAnnouncementDialogSchema = z.object({
  user: z
    .array(z.enum(["clients", "applicants", "website"]))
    .nonempty("At least one user type must be selected"),
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  file: z.any(),
  postDate: z.string().min(1, "Post Date is required"),
  postTime: z.string().min(1, "Post Time is required"),
  expiredDate: z.string().min(1, "Expired Date is required"),
  expiredDateTime: z.string().min(1, "Expired Time is required"),
});

const UpdateAnnouncementDialog = ({
  isOpen,
  onOpenChange,
  announcement,
}: UpdateAnnouncementDialogProps) => {
  const [title, setTitle] = useState(announcement?.title || "");
  const [content, setContent] = useState(announcement?.content || "");
  const [selectedUser, setSelectedUser] = useState(announcement?.user || "");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof UpdateAnnouncementDialogSchema>>({
    resolver: zodResolver(UpdateAnnouncementDialogSchema),
    defaultValues: {
      user: announcement?.user?.split(",") || [],
      title: announcement?.title || "",
      content: announcement?.content || "",
      file: undefined,
      postDate: announcement?.postDate || "",
      postTime: announcement?.postDate
        ? format(new Date(announcement.postDate), "HH:mm")
        : "",
      expiredDate: announcement?.expiredDate || "",
      expiredDateTime: announcement?.expiredDate
        ? format(new Date(announcement.expiredDate), "HH:mm")
        : "",
    },
  });

  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    mutationFn: async (data: IUpdateAnnouncement) => {
      const formData = new FormData();
      formData.append("id", data.Id);
      if (data.file && data.file.length > 0) {
        formData.append("file", data.file[0]);
      }
      formData.append("title", data.title);
      formData.append("content", data.content);
      formData.append("user", data.user.join(","));
      formData.append("expiredDate", data.expiredDate);
      formData.append("ExpiredTime", data.expiredDateTime);
      formData.append("postDate", data.postDate);
      formData.append("postTime", data.postTime);

      console.log(data, "formData");
      await adminApi.post("/api/announcement/update_announcement", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onMutate: () => {
      toast.loading("Updating of Announcement...", {
        id: "update-announcement",
      });
    },
    onSuccess: async () => {
      toast.dismiss("update-announcement");
      toast.success("Announcement updated successfully!");
      await queryClient.invalidateQueries({ queryKey: ["AnnouncementData"] });
      await queryClient.invalidateQueries({ queryKey: ["AnnouncementCounts"] });
      onOpenChange(false);
      reset();
    },
    onError: (error: Error) => {
      toast.dismiss("update-announcement");
      toast.error(
        "An error occurred while updating the announcement. Please try again."
      );
    },
  });

  const onSubmit = handleSubmit((data) => {
    // updateMutation.mutate({ ...data, Id: announcement?.id || 0 });

    if (!announcement) return;

    const noChanges =
      announcement.user === data.user.join(",") &&
      announcement.title === data.title &&
      announcement.content === data.content &&
      format(new Date(announcement.postDate), "yyyy-MM-dd") === data.postDate &&
      announcement.postTime === data.postTime + ":00" &&
      format(new Date(announcement.expiredDate), "yyyy-MM-dd") ===
        data.expiredDate &&
      format(
        new Date(
          announcement.expiredDateTime
            ? `1970-01-01T${announcement.expiredDateTime}`
            : "1970-01-01T00:00"
        ),
        "HH:mm"
      ) === format(new Date(`1970-01-01T${data.expiredDateTime}`), "HH:mm") &&
      (!data.file || data.file.length === 0);

    if (noChanges) {
      toast.warning("No changes detected.");
      return;
    }

    updateMutation.mutate({ ...data, Id: announcement.id });
  });

  useEffect(() => {
    if (announcement) {
      setValue("user", announcement.user?.split(",") || []);
      setValue("title", announcement.title);
      setValue("content", announcement.content);
      setValue(
        "postDate",
        format(new Date(announcement.postDate), "yyyy-MM-dd")
      );
      setValue(
        "postTime",
        format(new Date(`1970-01-01T${announcement.postTime}`), "HH:mm")
      );
      setValue(
        "expiredDate",
        format(new Date(announcement.expiredDate), "yyyy-MM-dd")
      );
      setValue(
        "expiredDateTime",
        format(new Date(`1970-01-01T${announcement.expiredDateTime}`), "HH:mm")
      );
    }
  }, [announcement, setValue]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Update Announcement</DialogTitle>
        <DialogDescription className="text-muted-foreground italic">
          Posted on:{" "}
          {announcement?.postDate
            ? format(new Date(announcement.postDate), "MM-dd-yyyy")
            : ""}
        </DialogDescription>
        <form className="space-y-4 text-foreground" onSubmit={onSubmit}>
          <div className="flex flex-col space-y-1">
            <Label htmlFor="user" className="flex items-center gap-1">
              Announcement for <span className="text-red-600">*</span>
            </Label>
            <div className="grid grid-cols-3 gap-4 w-full">
              {["clients", "applicants", "website"].map((type) => (
                <label
                  key={type}
                  className="flex items-center gap-2 p-3 border rounded-xl shadow-sm bg-white hover:bg-gray-50 cursor-pointer dark:bg-[hsl(20_8%_12%)]"
                >
                  <input
                    type="checkbox"
                    value={type}
                    checked={watch("user").includes(type)}
                    onChange={(e) => {
                      const current = watch("user");
                      if (e.target.checked) {
                        setValue("user", [...current, type], {
                          shouldValidate: true,
                        });
                      } else {
                        setValue(
                          "user",
                          current.filter((item) => item !== type),
                          { shouldValidate: true }
                        );
                      }
                    }}
                    className="w-5 h-5"
                  />
                  <span className="capitalize text-sm font-medium">{type}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex flex-col space-y-2">
            <Label htmlFor="title">Title</Label>
            <Textarea
              {...register("title")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="flex flex-col space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              {...register("content")}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={5}
            />
          </div>
          <div className="flex flex-col space-y-1">
            <Label htmlFor="file">
              Attachment <span className="text-red-600">*</span>
            </Label>
            <Input id="file" type="file" {...register("file")} />
            {announcement?.attachmentFileName && (
              <p className="text-sm text-muted-foreground mt-1 italic">
                Current File: {announcement.attachmentFileName}
              </p>
            )}
            {errors.file && (
              <p className="text-sm text-red-500">{errors.file.message}</p>
            )}
            {announcement?.attachmentPath && (
              <a
                href={announcement.attachmentPath}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 underline mt-1 block"
              >
                View current file
              </a>
            )}
          </div>
          <h2 className="font-serif font-semibold mb-2">Posting Schedule</h2>
          <div className="flex">
            <div className="w-full mr-1">
              <Label>Start Date</Label>
              <Input
                type="date"
                className="block dark:[color-scheme:dark]"
                {...register("postDate")}
              />
            </div>
            <div className="w-full">
              <Label>Start Time</Label>
              <Input
                type="time"
                className="block dark:[color-scheme:dark]"
                {...register("postTime")}
              />
            </div>
          </div>
          <div className="flex">
            <div className="w-full mr-1">
              <Label>End Date</Label>
              <Input
                type="date"
                className="block dark:[color-scheme:dark]"
                {...register("expiredDate")}
              />
            </div>
            <div className="w-full">
              <Label>End Time</Label>
              <Input
                type="time"
                className="block dark:[color-scheme:dark]"
                {...register("expiredDateTime")}
              />
            </div>
          </div>
          <DialogFooter>
            <div className="flex justify-end space-x-2 mt-6">
              <Button
                variant="ghost"
                type="button"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                variant="default"
                type="submit"
                disabled={updateMutation.status === "pending"}
              >
                {updateMutation.status === "pending" ? "Saving..." : "Save"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateAnnouncementDialog;
