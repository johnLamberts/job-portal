import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/services/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const AnnouncementDialogSchema = z.object({
  // user: z.string().min(1, "Target user is required"),
  user: z
    .array(z.enum(["clients", "applicants", "website"]))
    .nonempty("At least one user type must be selected"),
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  file: z
    .any()
    .refine((file) => file instanceof File, { message: "File is required" }),
  postDate: z.string().min(1, "Post Date is required"),
  postTime: z.string().min(1, "Post Time is required"),
  expiredDate: z.string().min(1, "Expired Date is required"),
  expiredDateTime: z.string().min(1, "Expired Time is required"),
});

type AnnouncementForm = z.infer<typeof AnnouncementDialogSchema>;

const CreateAnnouncementDialog = ({ isOpen, onOpenChange }: Props) => {
  const queryClient = useQueryClient();
  const form = useForm<AnnouncementForm>({
    resolver: zodResolver(AnnouncementDialogSchema),
    defaultValues: {
      user: [],
      title: "",
      content: "",
      file: undefined,
      postDate: "",
      postTime: "",
      expiredDate: "",
      expiredDateTime: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: AnnouncementForm) => {
      const formData = new FormData();
      formData.append("file", data.file);
      formData.append("title", data.title);
      formData.append("content", data.content);
      formData.append("user", data.user.join(","));
      formData.append("expiredDate", data.expiredDate);
      formData.append("expiredDateTime", data.expiredDateTime);
      formData.append("postDate", data.postDate);
      formData.append("postTime", data.postTime);

      await adminApi.post("/api/announcement/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onMutate: () => {
      toast.loading("Creating Announcement...", { id: "create-announcement" });
    },
    onSuccess: async () => {
      toast.dismiss("create-announcement");
      toast.success("Announcement saved successfully!");
      await queryClient.invalidateQueries({ queryKey: ["AnnouncementData"] });
      await queryClient.refetchQueries({
        queryKey: ["AnnouncementData"],
      });
      await queryClient.invalidateQueries({ queryKey: ["AnnouncementCounts"] });
      form.reset();
      onOpenChange(false);
    },
    onError: () => {
      toast.dismiss("create-announcement");
      toast.error("Failed to save announcement.");
    },
  });

  const onSubmit = (data: AnnouncementForm) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Create Announcement</DialogTitle>
        <DialogDescription className="text-muted-foreground italic" />

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4 text-foreground"
        >
          {/* Target User */}
          <div className="flex flex-col space-y-1">
            <Label htmlFor="user" className={"flex items-center gap-1"}>
              Announcement for <span className="text-red-600">*</span>
            </Label>
            {/* <Select
              value={form.watch("user")}
              onValueChange={(value) => form.setValue("user", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select which user" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="clients">Clients</SelectItem>
                  <SelectItem value="applicants">Applicants</SelectItem>
                  <SelectItem value="all">All</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select> */}
            <div className="grid grid-cols-3 gap-4 w-full">
              {["clients", "applicants", "website"].map((type) => (
                <label
                  key={type}
                  className="flex items-center gap-2 p-3 border rounded-xl shadow-sm bg-white hover:bg-gray-50 cursor-pointer dark:bg-[hsl(20_8%_12%)]"
                >
                  <Input
                    type="checkbox"
                    value={type}
                    className="w-5 h-5"
                    checked={form.watch("user").includes(type)}
                    onChange={(e) => {
                      const current = form.getValues("user");
                      if (e.target.checked) {
                        form.setValue("user", [...current, type]);
                      } else {
                        form.setValue(
                          "user",
                          current.filter((item) => item !== type)
                        );
                      }
                    }}
                  />
                  <span className="capitalize text-sm font-medium">{type}</span>
                </label>
              ))}
            </div>

            {form.formState.errors.user && (
              <span className="text-red-600 text-sm">
                {form.formState.errors.user.message}
              </span>
            )}
          </div>

          {/* Title */}
          <div className="flex flex-col space-y-1">
            <Label htmlFor="title" className={"flex items-center gap-1 "}>
              Title <span className="text-red-600">*</span>
            </Label>
            <Textarea
              id="title"
              {...form.register("title")}
              className="mt-1 p-2 border rounded"
            />
            {form.formState.errors.title && (
              <span className="text-red-600 text-sm">
                {form.formState.errors.title.message}
              </span>
            )}
          </div>

          {/* Content */}
          <div className="flex flex-col space-y-1">
            <Label htmlFor="content" className={"flex items-center gap-1"}>
              Content <span className="text-red-600">*</span>
            </Label>
            <Textarea
              id="content"
              {...form.register("content")}
              rows={5}
              className="mt-1 p-2 border rounded"
            />
            {form.formState.errors.content && (
              <span className="text-red-600 text-sm">
                {form.formState.errors.content.message}
              </span>
            )}
          </div>

          {/* File Attachment */}
          <div className="flex flex-col space-y-1">
            <Label htmlFor="file" className={"flex items-center gap-1"}>
              Attachment <span className="text-red-600">*</span>
            </Label>
            <Input
              id="file"
              type="file"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  form.setValue("file", e.target.files[0]);
                }
              }}
            />
            {form.formState.errors.file && (
              <span className="text-red-600 text-sm">
                {form.formState.errors.file.message}
              </span>
            )}
          </div>

          {/* Post Date & Post Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col space-y-1">
              <Label className={"flex items-center gap-1"}>
                Post Date <span className="text-red-600">*</span>
              </Label>
              <Input
                type="date"
                {...form.register("postDate")}
                className="block  dark:[color-scheme:dark]"
              />
              {form.formState.errors.postDate && (
                <span className="text-red-600 text-sm">
                  {form.formState.errors.postDate.message}
                </span>
              )}
            </div>

            <div className="flex flex-col space-y-1">
              <Label className={"flex items-center gap-1"}>
                Post Time <span className="text-red-600">*</span>
              </Label>
              <Input
                type="time"
                {...form.register("postTime")}
                className="block  dark:[color-scheme:dark]"
              />
              {form.formState.errors.postTime && (
                <span className="text-red-600 text-sm">
                  {form.formState.errors.postTime.message}
                </span>
              )}
            </div>
          </div>

          {/* Expired Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col space-y-1">
              <Label className={"flex items-center gap-1"}>
                Expired Date <span className="text-red-600">*</span>
              </Label>
              <Input
                type="date"
                {...form.register("expiredDate")}
                className="block  dark:[color-scheme:dark]"
              />
              {form.formState.errors.expiredDate && (
                <span className="text-red-600 text-sm">
                  {form.formState.errors.expiredDate.message}
                </span>
              )}
            </div>

            <div className="flex flex-col space-y-1">
              <Label className={"flex items-center gap-1"}>
                Expired Time <span className="text-red-600">*</span>
              </Label>
              <Input
                type="time"
                {...form.register("expiredDateTime")}
                className="block  dark:[color-scheme:dark]"
              />
              {form.formState.errors.expiredDateTime && (
                <span className="text-red-600 text-sm">
                  {form.formState.errors.expiredDateTime.message}
                </span>
              )}
            </div>
          </div>

          {/* Buttons */}
          <DialogFooter>
            <div className="flex justify-end space-x-2 mt-6">
              <Button
                variant="ghost"
                type="button"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.status === "pending"}>
                {mutation.status === "pending" ? "Saving..." : "Save"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAnnouncementDialog;
