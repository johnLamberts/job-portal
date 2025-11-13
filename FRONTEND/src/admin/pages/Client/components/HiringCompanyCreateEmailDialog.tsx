import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  IClientDetailsForEmail,
  IEmail,
} from "@/models/adminModels/hiringcompanies";
import { sendEmailHiringCompanies } from "@/services/admin/hiringcompanies/hirincompanies-service";

import { zodResolver } from "@hookform/resolvers/zod";
import { ScrollArea } from "@radix-ui/react-scroll-area";
import { useMutation } from "@tanstack/react-query";
import { Paperclip, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Editor from "react-simple-wysiwyg";
import { toast } from "sonner";
import { z } from "zod";

type HiringCompanyCreateEmailDialogProps = {
  open: boolean;
  isOpen: (open: boolean) => void;
  companyDetails: IClientDetailsForEmail[];
};
// 25 MB in bytes
const MAX_TOTAL_FILE_SIZE = 25 * 1024 * 1024;

const attachmentSchema = z
  .array(
    z.object({
      name: z.string().min(1, "Attachment name is required"),
      size: z.number().max(MAX_TOTAL_FILE_SIZE, "File size must be under 25MB"), // max 5MB
      type: z
        .string()
        .regex(
          /^(image|application)\/(pdf|jpeg|png|jpg)$/i,
          "Invalid file type. Only PDF, JPEG, PNG are allowed"
        ),
    })
  )
  .nullable() // Allows the array to be null
  .optional(); // Allows the array to be undefined

const formSchema = z.object({
  to: z
    .array(z.string().email({ message: "Invalid email format" }))
    .nonempty({ message: "At least one email is required!" }),
  subject: z.string().nonempty({ message: "Subject is required!" }),
  body: z.string().nonempty({ message: "Body is required!" }),
  attachments: attachmentSchema,
});

const HiringCompanyCreateEmailDialog = ({
  open,
  isOpen,
  companyDetails,
}: HiringCompanyCreateEmailDialogProps) => {
  console.log("companyDetails", companyDetails);
  const [inputValue, setInputValue] = useState<string>("");

  // Extract emails from `companyDetails`
  const initialEmails = companyDetails.map((c) => c.companyEmail);
  const [emails, setEmails] = useState<string[]>(initialEmails);

  const [showAll, setShowAll] = useState(false);
  console.log("initialEmails", initialEmails);
  const form = useForm<IEmail>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      to: [],
      subject: "",
      body: "",
      attachments: [],
    },
  });
  console.log(form.watch());
  const ref = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<File[] | null | undefined>([]);

  const handleOpenFile = (e: any) => {
    e.preventDefault();
    ref.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];

    selectedFiles.forEach((file) => {
      const isValidType = /^(image|application)\/(pdf|jpeg|png|jpg)$/i.test(
        file.type
      );
      if (!isValidType) {
        toast.error(
          `Invalid file type: ${file.name}. Only PDF, JPEG, PNG are allowed.`
        );
        return;
      }

      if (file.size > MAX_TOTAL_FILE_SIZE) {
        toast.error(`File size of ${file.name} exceeds the 25MB limit.`);
        return;
      }

      // If valid, add to attachments
      setAttachments((prevAttachments) => [...(prevAttachments ?? []), file]);
      form.setValue("attachments", [
        ...(form.getValues("attachments") || []),
        file,
      ]);
    });
  };

  const removeAttachment = (index: number) => {
    // Filter out the attachment from the local state and form state
    const updatedAttachments = attachments?.filter((_, i) => i !== index);
    setAttachments(updatedAttachments);
    form.setValue("attachments", updatedAttachments);
  };

  const getFileExtension = (filename: string) => {
    return filename.split(".").pop();
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "," || e.key === "Enter") {
      e.preventDefault();
      const newEmails = inputValue
        .split(",")
        .map((email) => email.trim())
        .filter(
          (email) =>
            email.length > 0 && z.string().email().safeParse(email).success
        );

      if (newEmails.length > 0) {
        const updatedEmails = [...emails, ...newEmails];
        setEmails(updatedEmails);
        form.setValue("to", updatedEmails); // Update form state
        setInputValue("");
      }
    }
  };
  // Populate email list after component mounts
  useEffect(() => {
    form.setValue("to", initialEmails);
    setEmails(initialEmails);
  }, [companyDetails]); // Runs when companyDetails change

  const handleRemoveEmail = (emailToRemove: string) => {
    const updatedEmails = emails.filter((email) => email !== emailToRemove);
    setEmails(updatedEmails);
    form.setValue("to", updatedEmails);
  };

  const mutation = useMutation({
    mutationFn: (data: FormData) => sendEmailHiringCompanies(data),
    onMutate: () => toast.loading("Sending email...", { id: "sending-email" }),
    onSuccess: (success: any) => {
      console.log("Email sent successfully:", success);
      toast.dismiss("sending-email");
      toast.success("Email sent successfully!");
      isOpen(false); // Close dialog after success
    },
    onError: (error: any) => {
      toast.dismiss("sending-email");
      toast.error(
        `Error: ${error?.response?.data?.message || "Failed to send email"}`
      );
    },
  });

  // const onSubmit = (data: IEmail) => {
  //   console.log(formSchema.safeParse(data));
  //   const emailData: IEmail = {
  //     ...data,
  //     companyDetails: companyDetails, // Attach companyDetails
  //   };
  //   console.log("Submitted Data:", emailData);
  //     .mutate(emailData);
  // };

  const onSubmit = async (data: IEmail) => {
    if (data.to.length === 0) {
      toast.error("Please add at least one email address.");
      return;
    }

    const formData = new FormData();

    data.to.forEach((email) => {
      formData.append("To", email);
    });

    formData.append("Subject", data.subject);
    formData.append("Body", data.body);

    if (attachments && attachments.length > 0) {
      attachments.forEach((file) => {
        formData.append("Attachments", file, file.name); // matches IFormFile property
      });
    }

    // Serialize complex objects as JSON
    formData.append("companyDetails", JSON.stringify(companyDetails));
    // formData.append("applicantDetails", JSON.stringify(applicantDetails));

    mutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={isOpen}>
      <DialogContent className="min-w-[30vw] max-w-[40vw]">
        <DialogHeader>
          <DialogTitle>Send Email</DialogTitle>
          <DialogDescription>
            Enter recipient emails and compose your message.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Email Input Field */}
            <div className="w-full">
              <Label className="block text-sm font-medium text-gray-700 mb-1">
                Input Email Address
              </Label>
              <Input
                placeholder="Enter email and press comma"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                className="border focus:ring-0 w-full hover:border-green-400"
              />
            </div>

            <FormControl>
              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-1">
                  To
                </Label>
                <FormControl>
                  <div className="border p-2 rounded flex flex-wrap gap-2 min-h-[40px]">
                    <div className="flex flex-wrap gap-2">
                      {showAll
                        ? emails.map((email) => (
                            <EmailChip
                              key={email}
                              email={email}
                              onRemove={handleRemoveEmail}
                            />
                          ))
                        : emails
                            .slice(0, 3)
                            .map((email) => (
                              <EmailChip
                                key={email}
                                email={email}
                                onRemove={handleRemoveEmail}
                              />
                            ))}
                      {!showAll && emails.length > 3 && (
                        <button
                          type="button"
                          className="text-blue-500 text-sm font-semibold"
                          onClick={() => setShowAll(true)}
                        >
                          +{emails.length - 3} more
                        </button>
                      )}
                      {showAll && (
                        <button
                          type="button"
                          className="text-blue-500 text-sm font-semibold"
                          onClick={() => setShowAll(false)}
                        >
                          Show less
                        </button>
                      )}
                    </div>
                  </div>
                </FormControl>
              </div>
            </FormControl>

            {/* Subject Input */}
            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter subject" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Attachment Input */}
            {/*             
            <FormField
              control={form.control}
              name="attachments"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Add Attachment</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="w-full"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             */}
            <Button onClick={handleOpenFile}>
              <Paperclip />
              Add Attachment
            </Button>
            <Input
              ref={ref}
              type="file"
              id="file-input"
              className="hidden"
              onChange={handleFileChange}
              multiple
            />
            {/* Attachment Preview */}
            <FormField
              control={form.control}
              name="attachments"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    {/* Conditional rendering for attachments */}
                    {attachments && attachments.length > 0 && (
                      <Card className="mt-4 p-2 border rounded-md">
                        <h2 className="text-sm font-semibold mb-2">
                          Attachment Preview:
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                          {attachments.map((attachment, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-2 border rounded-md w-full gap-2"
                            >
                              <div className="flex items-center gap-2 flex-wrap w-full">
                                <span className="text-sm truncate">
                                  {attachment.name}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {Math.round(attachment.size / 1024)} KB
                                </span>
                                <span className="text-xs text-gray-500">
                                  {getFileExtension(attachment.name)}
                                </span>
                                <X
                                  onClick={() => removeAttachment(index)}
                                  className="text-xs text-red-500 hover:text-red-700 cursor-pointer"
                                  size={16}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Body Editor */}
            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Body <Label className="text-red-500">*</Label>
                  </FormLabel>
                  <FormControl>
                    {/* <Editor
                      containerProps={{
                        style: { resize: "vertical", height: "230px" },
                      }}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      onPaste={(e) => {
                        // check if clipboard contains an image
                        const hasImage = Array.from(
                          e.clipboardData?.items ?? []
                        ).some((item) => item.type.startsWith("image/"));

                        if (hasImage) {
                          e.preventDefault(); // block image paste
                          toast.info("Pasting an image is not allowed!");
                        }
                      }}
                    /> */}
                    <ScrollArea className="h-[230px] rounded-md border">
                      <div className="h-full w-full min-h-0 p-2">
                        {" "}
                        {/* min-h-0 needed for flex parents */}
                        <Editor
                          containerProps={{
                            style: {
                              resize: "vertical",
                              height: "230px",
                              fontSize: "12px",
                              display: "flex",
                              flexDirection: "column",
                              overflow: "auto",
                              overflowWrap: "break-word",
                              wordBreak: "break-word",
                            },
                          }}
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
                        />
                      </div>
                    </ScrollArea>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit">Send</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default HiringCompanyCreateEmailDialog;
const EmailChip = ({
  email,
  onRemove,
}: {
  email: string;
  onRemove: (email: string) => void;
}) => (
  <div className="bg-slate-300 text-[11px] p-2 rounded-2xl flex items-center">
    {email}
    <button
      type="button"
      className="ml-2 text-red-500 text-[11px] font-bold"
      onClick={() => onRemove(email)}
    >
      ✕
    </button>
  </div>
);
