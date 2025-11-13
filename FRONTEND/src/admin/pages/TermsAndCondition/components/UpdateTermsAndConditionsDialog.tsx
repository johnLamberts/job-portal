import { Button } from "@/components/ui/button";
import {
  DialogHeader,
  DialogFooter,
  DialogContent,
  DialogTitle,
  Dialog,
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { ITermsAndConditionsRequest } from "@/models/adminModels/ITermsAndConditions";
import {
  getTermsAndConditionsById,
  updateTermsAndConditions,
} from "@/services/admin/termsandconditions/termsandcondition-service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import Editor, { Toolbar } from "react-simple-wysiwyg";
import { toast } from "sonner";
import "../css/editor.css";
import { z } from "zod";
import { modules } from "../../../data/modules";

type UpdateTermsAndConditionsDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  updateId: number;
};

const UpdateTermsAndConditionsDialog = ({
  isOpen,
  onOpenChange,
  updateId,
}: UpdateTermsAndConditionsDialogProps) => {
  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    mutationFn: ({
      data,
      updateId,
    }: {
      data: ITermsAndConditionsRequest;
      updateId: number;
    }) => updateTermsAndConditions(data, updateId),
    onSuccess: (success) => {
      queryClient.invalidateQueries({
        queryKey: ["TermsAndConditionsData"],
      });
      toast.success(success.message);
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const formSchema = z
    .object({
      title: z.string().nonempty("Title is required"),
      type: z.enum(["Applicant", "Client", "Website"], {
        errorMap: () => ({ message: "Invalid type selected" }),
      }),
      // content: z
      //   .string()
      //   .min(1, { message: "Content is required" })
      //   .transform((val) => val.replace(/<[^>]*>/g, "").trim()),
      content: z.string().superRefine((val, ctx) => {
        //Check if content is effectively empty (after stripping tags & spaces)
        const textOnly = val
          .replace(/<div><br><\/div>/gi, "")
          .replace(/<br\s*\/?>/gi, "")
          .replace(/<div>\s*<\/div>/gi, "")
          .replace(/&nbsp;/gi, "")
          .replace(/<[^>]*>/g, "") // strip only for validation
          .trim();

        if (!textOnly || textOnly.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Content is required",
          });
        }
      }),

      pageModule: z.string(),
      language: z.string().nonempty("Langugae is required"),
    })
    .superRefine((data, ctx) => {
      const allowedValues =
        data.type === "Client"
          ? Object.values(modules.clientModules).flat()
          : data.type === "Applicant"
          ? Object.values(modules.applicantModules).flat()
          : data.type === "Website"
          ? Object.values(modules.websiteModules).flat()
          : [];

      if (!allowedValues.includes(data.pageModule)) {
        ctx.addIssue({
          path: ["pageModule"],
          code: z.ZodIssueCode.custom,
          message: "Please select a valid page module",
        });
      }
    });

  const { data } = useQuery({
    queryKey: ["TermsAndConditionsData", updateId],
    queryFn: () => getTermsAndConditionsById(updateId),
    enabled: !!updateId,
    staleTime: 5000,
  });
  const form = useForm<ITermsAndConditionsRequest>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      // Provide default values here as well
      title: "",
      type: "Applicant",
      content: "",
      pageModule: "",
      language: "",
    } as ITermsAndConditionsRequest,
  });
  const selectedType = form.watch("type");

  const formatGroupLabel = (group: string): string => {
    return group
      .replace(/([a-z])([A-Z])/g, "$1 $2") // Insert space before capital letters
      .replace(/^./, (str) => str.toUpperCase()); // Capitalize first letter
  };

  const pageModuleOptions =
    selectedType === "Client"
      ? Object.entries(modules.clientModules).flatMap(([group, items]) =>
          items.map((value) => ({ group, value }))
        )
      : selectedType === "Applicant"
      ? Object.entries(modules.applicantModules).flatMap(([group, items]) =>
          items.map((value) => ({ group, value }))
        )
      : selectedType === "Website"
      ? Object.entries(modules.websiteModules).flatMap(([group, items]) =>
          items.map((value) => ({ group, value }))
        )
      : [];

  const groupedOptions = pageModuleOptions.reduce((acc, { group, value }) => {
    if (!acc[group]) acc[group] = [];
    acc[group].push(value);
    return acc;
  }, {} as Record<string, string[]>);

  useEffect(() => {
    form.resetField("pageModule");
  }, [selectedType]);

  useEffect(() => {
    if (data) {
      form.reset({
        title: data.title,
        type: data.type, // "Applicant" | "Client"
        content: data.content,
        pageModule: data.pageModule, // e.g. "Profile"
        language: data.language,
      });
    }
  }, [data]);
  const onSubmit = (data: ITermsAndConditionsRequest) => {
    const hasChanges = Object.keys(form.formState.dirtyFields).length > 0;

    if (!hasChanges) {
      //toast.info("No changes detected.");
      toast.warning("No changes detected.");
      return;
    }

    updateMutation.mutate({ data, updateId });
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[50vw] h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Terms and Conditions</DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid grid-cols-3 gap-2">
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Language <Label className="text-red-500">*</Label>
                      </FormLabel>
                      <FormControl>
                        <Input disabled={true} {...field} value={field.value} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          {/* Key change: defaultValue */}
                          <SelectTrigger>
                            <SelectValue placeholder="Select a type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem
                                value="Applicant"
                                className="cursor-pointer hover:bg-gray-500 hover:text-white"
                              >
                                Applicant
                              </SelectItem>
                              <SelectItem
                                value="Client"
                                className="cursor-pointer hover:bg-gray-500 hover:text-white"
                              >
                                Client
                              </SelectItem>
                              <SelectItem
                                value="Website"
                                className="cursor-pointer hover:bg-gray-500 hover:text-white"
                              >
                                Landing Page
                              </SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="pageModule"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Modules <Label className="text-red-500">*</Label>
                      </FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Module" />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(groupedOptions).map(
                              ([group, values]) => (
                                <SelectGroup key={group}>
                                  <SelectLabel>
                                    {formatGroupLabel(group)}
                                  </SelectLabel>
                                  {values.map((value) => (
                                    <SelectItem
                                      key={value}
                                      value={value}
                                      className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                    >
                                      {value}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              )
                            )}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 mt-2">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Purchase Conditions"
                          {...field}
                          value={field.value || ""} // Ensure field.value is never undefined
                          onChange={(e) => field.onChange(e.target.value)} // Update form state
                          // onChange={(e) => {
                          //   const value = e.target.value;
                          //   const regex = languageRegex[language] || null;

                          //   // Strip disallowed characters if a language is selected
                          //   const cleanedValue = regex
                          //     ? value.replace(regex, "")
                          //     : value;

                          //   field.onChange(cleanedValue);
                          // }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="mt-4">
                {/* Content Field (Controlled Component for Editor) */}
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content</FormLabel>
                      <FormControl>
                        <Editor
                          containerProps={{
                            style: {
                              resize: "vertical",
                              height: "60vh",
                              width: "auto",
                              display: "flex",
                              flexDirection: "column",
                              overflow: "hidden",
                              overflowWrap: "break-word",
                              wordBreak: "break-word",
                              whiteSpace: "pre-wrap",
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
                        >
                          <Toolbar
                            style={{
                              position: "sticky",
                              top: 0,
                              width: "100%",
                              zIndex: 3,
                              background: "white",
                            }}
                          ></Toolbar>
                        </Editor>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter className="mt-4">
                <Button type="submit">
                  Save changes{" "}
                  {updateMutation.isPending ? (
                    <Spinner className="text-slate-100" />
                  ) : (
                    ""
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};
export default UpdateTermsAndConditionsDialog;
