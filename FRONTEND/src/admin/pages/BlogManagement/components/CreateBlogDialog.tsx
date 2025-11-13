import { useState } from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, MonitorCog, SendHorizonal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminApi } from "@/services/axiosInstance";
import Editor, { Toolbar } from "react-simple-wysiwyg";
import BlogPreviewDialog from "./PreviewArticleBeforeSaving";

const BlogDialogSchema = z.object({
  title: z.string().min(1, "Title is required"),
  header: z.string().min(1, "Header is required"),
  body: z.string().min(1, "Body is required"),
  footer: z.string().min(1, "Footer is required"),
  location: z.string().min(1, "Location is required"),
  category: z.string().min(1, "Category is required"),
  tags: z.string().optional(),
  minutesRead: z
    .string()
    .min(1, "Minutes read is required")
    .regex(/^\d+$/, "Only numbers are allowed")
    .transform((val) => Number(val))
    .refine((val) => val > 0 && val <= 99, "Must be between 1 and 99"),
  authorName: z.string().min(1, "Author name is required"),
  authorDetails: z.string().optional(),
  file: z
    .any()
    .refine((file) => file instanceof File && file.type.startsWith("image/"), {
      message: "Only image files are allowed",
    })
    .refine((file) => file.size <= 5 * 1024 * 1024, {
      message: "Image must be less than 5MB",
    }),
  authorPhoto: z
    .any()
    .refine((file) => file instanceof File && file.type.startsWith("image/"), {
      message: "Only image files are allowed",
    })
    .refine((file) => file.size <= 5 * 1024 * 1024, {
      message: "Image must be less than 5MB",
    }),
});

type BlogForm = z.infer<typeof BlogDialogSchema>;

type CreateBlogDialogProps = {
  open: boolean;
  isOpen: (open: boolean) => void;
};

const CreateBlogDialog = ({ open, isOpen }: CreateBlogDialogProps) => {
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [authorProfilePhoto, setauthorProfilePhoto] = useState<File | null>(
    null
  );
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const queryClient = useQueryClient();
  const form = useForm<BlogForm>({
    resolver: zodResolver(BlogDialogSchema),
    defaultValues: {
      title: "",
      header: "",
      body: "",
      footer: "",
      location: "",
      category: "",
      tags: "",
      minutesRead: 0,
      authorName: "",
      authorDetails: "",
      file: undefined,
      authorPhoto: undefined,
    },
  });

  const mutation = useMutation({
    onMutate: () => {
      toast.loading("Creating Blog...", { id: "create-blog" });
    },
    mutationFn: async (data: BlogForm) => {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("header", data.header);
      formData.append("body", data.body);
      formData.append("footer", data.footer);
      formData.append("location", data.location);
      formData.append("category", data.category);
      formData.append("tags", data.tags ?? "");
      formData.append("minutesRead", form.getValues("minutesRead").toString());
      formData.append("authorName", data.authorName);
      formData.append("authorDetails", data.authorDetails ?? "");
      formData.append("file", data.file);
      formData.append("authorPhoto", data.authorPhoto);

      await adminApi.post("/api/blog/create", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: async () => {
      toast.dismiss("create-blog");
      toast.success("Blog saved successfully!");
      await queryClient.invalidateQueries({ queryKey: ["BlogList"] });
      form.reset();
      setauthorProfilePhoto(null);
      setThumbnail(null);
      isOpen(false);
    },
    onError: () => {
      toast.dismiss("create-blog");
      toast.error("Failed to save blog.");
    },
  });

  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setThumbnail(file);
      form.setValue("file", file);
    }
  };

  const handleProfileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const authorPhoto = e.target.files[0];
      setauthorProfilePhoto(authorPhoto);
      form.setValue("authorPhoto", authorPhoto);
    }
  };

  const onSubmit = (data: BlogForm) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={isOpen}>
      <DialogContent className="flex max-w-7xl h-[95vh] overflow-y-auto ">
        <DialogHeader>
          <DialogTitle></DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex gap-2 w-full h-auto -mt-5 "
          >
            {/* Blog Editor */}
            <div className="flex flex-col flex-1 bg-white rounded-xl shadow p-2 h-[calc(130vh-80px)] dark:bg-[hsl(20_8%_12%)]">
              <div className="w-[850px] mb-2">
                <div className="flex items-end justify-between gap-3 w-full">
                  <div className="flex-1">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem className="w-full">
                          <FormLabel className="font-semibold">
                            Blog Title
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Blog Title"
                              className="w-full"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      type="button"
                      className="flex items-center gap-1"
                      onClick={() => setPreviewOpen(true)}
                    >
                      <Eye className="h-4 w-4" />
                      Preview
                    </Button>

                    <Button
                      type="submit"
                      className="flex items-center gap-1 bg-gradient-to-r from-green-700 to-green-500 text-white"
                    >
                      <SendHorizonal className="h-4 w-4" />
                      Publish
                    </Button>
                  </div>
                </div>
              </div>
              <div className="h-[20vh] mb-2 w-[850px]">
                <FormField
                  control={form.control}
                  name="header"
                  render={({ field }) => (
                    <FormItem className="h-full">
                      <FormLabel className="font-semibold">Header</FormLabel>
                      <FormControl className="h-full overflow-y-auto">
                        {/* <div className="my-editor mt-3"> */}
                        <Editor
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          onPaste={(e) => {
                            const clipboardItems = Array.from(
                              e.clipboardData?.items ?? []
                            );
                            const hasImageFile = clipboardItems.some((item) =>
                              item.type.startsWith("image/")
                            );
                            const html =
                              e.clipboardData?.getData("text/html") || "";
                            const hasImageTag =
                              /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(
                                html
                              );

                            if (hasImageFile || hasImageTag) {
                              e.preventDefault();
                              toast.info("Pasting images is not allowed!");
                            }
                          }}
                          containerProps={{
                            style: {
                              resize: "vertical",
                              height: "100%",
                              fontSize: "10px",
                              display: "flex",
                              flexDirection: "column",
                              overflow: "hidden",
                              overflowWrap: "break-word",
                              wordBreak: "break-word",
                              whiteSpace: "pre-wrap",
                            },
                          }}
                        >
                          <Toolbar
                            style={{
                              position: "sticky",
                              top: 0,
                              // width: "100%",
                              zIndex: 3,
                              background: "white",
                            }}
                          />
                        </Editor>
                        {/* </div> */}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex-1 min-h-0 mb-2 mt-8 w-[850px]">
                <FormField
                  control={form.control}
                  name="body"
                  render={({ field }) => (
                    <FormItem className="flex flex-col h-full">
                      <FormLabel className="font-semibold">Body</FormLabel>
                      <FormControl className="flex-1 flex flex-col h-auto">
                        {/* <div className="my-editor flex-1 max-h-[100%]"> */}
                        <Editor
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          containerProps={{
                            style: {
                              // resize: "vertical",
                              flex: 1,
                              height: "100%",
                              fontSize: "10px",
                              display: "flex",
                              flexDirection: "column",
                              overflow: "auto",
                              overflowWrap: "break-word",
                              wordBreak: "break-word",
                              whiteSpace: "pre-wrap",
                            },
                          }}
                        >
                          <Toolbar
                            style={{
                              position: "sticky",
                              top: 0,
                              // width: "100%",
                              // height: "containerHeight",
                              zIndex: 3,
                              background: "white",
                            }}
                          />
                        </Editor>
                        {/* </div> */}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="h-[20vh] mb-9 w-[850px]">
                <FormField
                  control={form.control}
                  name="footer"
                  render={({ field }) => (
                    <FormItem className="h-full">
                      <FormLabel className="font-semibold">Footer</FormLabel>
                      <FormControl className="h-full overflow-y-auto">
                        {/* <div className="my-editor mt-3"> */}
                        <Editor
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          onPaste={(e) => {
                            const clipboardItems = Array.from(
                              e.clipboardData?.items ?? []
                            );
                            const hasImageFile = clipboardItems.some((item) =>
                              item.type.startsWith("image/")
                            );
                            const html =
                              e.clipboardData?.getData("text/html") || "";
                            const hasImageTag =
                              /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(
                                html
                              );

                            if (hasImageFile || hasImageTag) {
                              e.preventDefault();
                              toast.info("Pasting images is not allowed!");
                            }
                          }}
                          containerProps={{
                            style: {
                              // resize: "vertical",
                              height: "100%",
                              fontSize: "10px",
                              display: "flex",
                              flexDirection: "column",
                              // overflow: "hidden",
                              // overflowWrap: "break-word",
                              // wordBreak: "break-word",
                              // whiteSpace: "pre-wrap",
                            },
                          }}
                        >
                          <Toolbar
                            style={{
                              position: "sticky",
                              top: 0,
                              width: "100%",
                              height: "100%",
                              zIndex: 3,
                              background: "white",
                            }}
                          />
                        </Editor>
                        {/* </div> */}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Blog Settings */}
            <Card className="w-80 h-[calc(130vh-80px)] bg-green-50 border-none shadow-md dark:bg-[hsl(20_8%_12%)]">
              <CardHeader>
                <div className="flex gap-2">
                  <MonitorCog />
                  <CardTitle className="text-lg">Blog Settings</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 ">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">
                        Blog Location
                      </FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Location" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ph">Philippines</SelectItem>
                            <SelectItem value="jp">Japan</SelectItem>
                            <SelectItem value="kr">Korea</SelectItem>
                            <SelectItem value="cn">China</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">
                        Blog Category
                      </FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Type Category" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Tags</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Add tags" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="minutesRead"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">
                        Minutes Read
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Estimated Reading Time"
                          type="text"
                          maxLength={2}
                          onInput={(e) => {
                            e.currentTarget.value =
                              e.currentTarget.value.replace(/[^0-9]/g, "");
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="file"
                  render={() => (
                    <FormItem>
                      <FormLabel className="font-semibold">
                        Blog Thumbnail
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleThumbnailUpload}
                        />
                      </FormControl>
                      {thumbnail && (
                        <img
                          src={URL.createObjectURL(thumbnail)}
                          alt="Thumbnail Preview"
                          className="mt-2 w-full h-32 object-cover rounded-lg"
                        />
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="authorPhoto"
                  render={() => (
                    <FormItem className="justify-items-center">
                      <FormControl>
                        <div className="relative justify-center items-center">
                          {/* Hidden actual file input */}
                          <Input
                            id="file-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleProfileUpload}
                          />

                          {/* Styled upload box */}
                          <label
                            htmlFor="file-upload"
                            className="flex items-center justify-center border-2 border-dashed border-gray-300 
             rounded-full cursor-pointer hover:border-gray-400 hover:bg-gray-50 
             transition w-32 h-32 text-center overflow-hidden "
                          >
                            {/* Preview after upload */}
                            {authorProfilePhoto ? (
                              <img
                                src={URL.createObjectURL(authorProfilePhoto)}
                                alt="Profile Preview"
                                className="w-full h-40 object-cover rounded-lg shadow-sm border"
                              />
                            ) : (
                              <span className="text-sm text-gray-600 font-medium">
                                Upload Photo
                              </span>
                            )}
                          </label>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="authorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">
                        Author Name
                      </FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Type Name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="authorDetails"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">
                        Author Details
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Type Details"
                          className="text-xs"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </form>
        </Form>
      </DialogContent>
      <BlogPreviewDialog
        open={previewOpen}
        onClose={setPreviewOpen}
        articleData={{
          title: form.getValues("title"),
          header: form.getValues("header"),
          body: form.getValues("body"),
          footer: form.getValues("footer"),
          thumbnail,
          authorPhoto: authorProfilePhoto,
          authorName: form.getValues("authorName"),
          authorDetails: form.getValues("authorDetails"),
          minutesRead: form.getValues("minutesRead").toString(),
        }}
      />
    </Dialog>
  );
};

export default CreateBlogDialog;
