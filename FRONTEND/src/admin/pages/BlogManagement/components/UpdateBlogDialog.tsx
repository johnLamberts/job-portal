import { useEffect, useState } from "react";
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
import { toast } from "sonner";
import Editor, { Toolbar } from "react-simple-wysiwyg";
import {
  retrieveArticleContent,
  updateArticleContent,
} from "@/services/admin/Blog/blog-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import BlogPreviewDialog from "./PreviewArticleBeforeSaving";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  header: z.string().optional(),
  body: z.string().optional(),
  footer: z.string().optional(),
  location: z.string().optional(),
  category: z.string().optional(),
  tags: z.string().optional(),
  minutesRead: z
    .string()
    .min(1, "Minutes read is required")
    .regex(/^\d+$/, "Only numbers are allowed")
    .transform((val) => Number(val))
    .refine((val) => val > 0 && val <= 60, "Must be between 1 and 60")
    .optional(),
  file: z
    .union([
      z.string().url().optional(), // existing URL
      z
        .instanceof(File)
        .refine((file) => file.type.startsWith("image/"), {
          message: "Only image files are allowed",
        })
        .refine((file) => file.size <= 5 * 1024 * 1024, {
          message: "Image must be less than 5MB",
        }),
    ])
    .optional(),
  authorPhoto: z
    .union([
      z.string().url().optional(), // existing URL
      z
        .instanceof(File)
        .refine((file) => file.type.startsWith("image/"), {
          message: "Only image files are allowed",
        })
        .refine((file) => file.size <= 5 * 1024 * 1024, {
          message: "Image must be less than 5MB",
        }),
    ])
    .optional(),
  authorName: z.string().optional(),
  authorDetails: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

type UpdateBlogDialogProps = {
  open: boolean;
  isOpen: (open: boolean) => void;
  blogId?: number | null;
};

const UpdateBlogDialog = ({ open, isOpen, blogId }: UpdateBlogDialogProps) => {
  const queryClient = useQueryClient();
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [authorProfilePhoto, setAuthorProfilePhoto] = useState<File | null>(
    null
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      header: "",
      body: "",
      footer: "",
      location: "",
      category: "",
      tags: "",
      minutesRead: 0,
      file: undefined,
      authorPhoto: undefined,
      authorName: "",
      authorDetails: "",
    },
  });

  const mutation = useMutation({
    mutationFn: updateArticleContent,
    onMutate: () => {
      toast.loading("Updating article...", { id: "update-article" });
    },
    onSuccess: async () => {
      toast.dismiss("update-article");
      toast.success("Article updated successfully!");
      await queryClient.invalidateQueries({ queryKey: ["BlogList"] });
      isOpen(false);
    },
    onError: (error: Error) => {
      console.error("Error updating article:", error);
      toast.error("An error occurred while updating the article.");
      toast.dismiss("update-article");
    },
  });

  useEffect(() => {
    const fetchArticle = async () => {
      if (!open || !blogId) return;

      try {
        toast.loading("Fetching article details...", { id: "fetch-article" });
        const data = await retrieveArticleContent(blogId);
        if (!data) throw new Error("No article data returned.");

        form.reset({
          title: data.title ?? "",
          header: data.header ?? "",
          body: data.body ?? "",
          footer: data.footer ?? "",
          location: data.location ?? "",
          category: data.category ?? "",
          tags: data.tags ?? "",
          minutesRead: data.minutesRead?.toString() ?? "",
          file: data.thumbnail?.toString() ?? "",
          authorPhoto: data.authorPicture?.toString() ?? "",
          authorName: data.authorName ?? "",
          authorDetails: data.authorDetails ?? "",
        });
        toast.dismiss("fetch-article");
        toast.success("Article details loaded!");
      } catch (err) {
        console.error("Error fetching article:", err);
        toast.error("Failed to load article details.");
        toast.dismiss("fetch-article");
      }
    };
    fetchArticle();
  }, [open, blogId]);

  const onSubmit = (values: FormValues) => {
    if (!blogId) return;

    const formData = new FormData();

    Object.entries(values).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        // only append non-empty fields
        if (val instanceof File) {
          formData.append(key, val);
        } else {
          formData.append(key, val.toString());
        }
      }
    });

    formData.append("id", blogId.toString());

    mutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={isOpen}>
      <DialogContent className="max-w-7xl h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle></DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex h-auto gap-2 -mt-5"
          >
            {/* Blog Editor */}
            <div className="flex flex-col flex-1 bg-white rounded-xl shadow p-2 h-[calc(130vh-80px)] dark:bg-[hsl(20_8%_12%)]">
              <div className="w-[865px] mb-2">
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
              <div className="h-[20vh] mb-2 w-[865px]">
                <FormField
                  control={form.control}
                  name="header"
                  render={({ field }) => (
                    <FormItem className="h-full">
                      <FormLabel className="font-semibold">Header</FormLabel>
                      <FormControl className="h-full overflow-y-auto">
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
                              zIndex: 3,
                              background: "white",
                            }}
                          />
                        </Editor>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex-1 min-h-0 mb-2 mt-8 w-[865px]">
                <FormField
                  control={form.control}
                  name="body"
                  render={({ field }) => (
                    <FormItem className="flex flex-col h-full">
                      <FormLabel className="font-semibold">Body</FormLabel>
                      <FormControl className="flex-1 flex flex-col h-auto">
                        <Editor
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          containerProps={{
                            style: {
                              resize: "vertical",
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
                              zIndex: 3,
                              background: "white",
                            }}
                          />
                        </Editor>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="h-[20vh] mb-8 w-[865px]">
                <FormField
                  control={form.control}
                  name="footer"
                  render={({ field }) => (
                    <FormItem className="h-full">
                      <FormLabel className="font-semibold">Footer</FormLabel>
                      <FormControl className="h-full overflow-y-auto">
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
                              zIndex: 3,
                              background: "white",
                            }}
                          />
                        </Editor>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Blog Settings */}
            <Card className="w-80 flex-1 bg-green-50 border-none shadow-md dark:bg-[hsl(20_8%_12%)]">
              <CardHeader>
                <div className="flex gap-2">
                  <MonitorCog />
                  <CardTitle className="text-lg">Blog Settings</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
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
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              form.setValue("file", file);
                              setThumbnail(file);
                            }
                          }}
                        />
                      </FormControl>
                      {thumbnail == null ? (
                        <img
                          src={form.watch("file")}
                          alt="Thumbnail Preview"
                          className="mt-2 w-full h-32 object-cover rounded-lg"
                        />
                      ) : (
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
                          <input
                            id="file-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                form.setValue("authorPhoto", file);
                                setAuthorProfilePhoto(file);
                              }
                            }}
                          />

                          {/* Styled upload box */}
                          <label
                            htmlFor="file-upload"
                            className="flex items-center justify-center border-2 border-dashed border-gray-300 
             rounded-full cursor-pointer hover:border-gray-400 hover:bg-gray-50 
             transition w-32 h-32 text-center overflow-hidden "
                          >
                            {/* Preview after upload */}
                            {authorProfilePhoto == null ? (
                              <img
                                src={form.watch("authorPhoto")}
                                alt="Profile Preview"
                                className="w-full h-40 object-cover rounded-lg shadow-sm border"
                              />
                            ) : (
                              <img
                                src={URL.createObjectURL(authorProfilePhoto)}
                                alt="Profile Preview"
                                className="w-full h-40 object-cover rounded-lg shadow-sm border"
                              />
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
        onClose={() => setPreviewOpen(false)}
        articleData={{
          title: form.getValues("title"),
          header: form.getValues("header"),
          body: form.getValues("body"),
          footer: form.getValues("footer"),
          thumbnail: thumbnail ?? form.getValues("file"),
          authorPhoto: authorProfilePhoto ?? form.getValues("authorPhoto"),
          authorName: form.getValues("authorName"),
          authorDetails: form.getValues("authorDetails"),
          minutesRead: form.getValues("minutesRead")?.toString(),
        }}
      />
    </Dialog>
  );
};

export default UpdateBlogDialog;
