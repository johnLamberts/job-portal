import { modules } from "@/admin/data/modules";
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
import {
  ITermsAndConditions,
  ITermsAndConditionsRequest,
} from "@/models/adminModels/ITermsAndConditions";
import { createTermsAndConditions } from "@/services/admin/termsandconditions/termsandcondition-service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Editor, { Toolbar } from "react-simple-wysiwyg";
import { toast } from "sonner";
import "../css/editor.css";
import { z } from "zod";
import { Input } from "@/components/ui/input";

type AddTermsAndConditionsDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  existingTerms: ITermsAndConditions[] | undefined;
};

const AddTermsAndConditionsDialog = ({
  isOpen,
  onOpenChange,
  existingTerms,
}: AddTermsAndConditionsDialogProps) => {
  const [language, setLanguage] = useState<string>("");

  // ---------------- Schema ----------------
  const formSchema = z.object({
    title: z.string().nonempty("Title is required"),
    type: z.enum(["Applicant", "Client", "Website"], {
      errorMap: () => ({ message: "Invalid type selected" }),
    }),
    content: z
      .string()
      .min(1, { message: "Content is required" })
      .transform((val) => val.replace(/<[^>]*>/g, "").trim()),
    pageModule: z.string(),
    language: z.string().nonempty("Language is required"),
  });

  // ---------------- Form ----------------
  const form = useForm<ITermsAndConditionsRequest>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      type: "Applicant",
      content: "",
      pageModule: "",
      language: "",
    },
  });

  const selectedType = form.watch("type");
  const selectedLanguage = form.watch("language");

  // ---------------- Options ----------------
  const formatGroupLabel = (group: string): string =>
    group
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/^./, (str) => str.toUpperCase());

  const pageModuleOptions: { group: string; value: string }[] =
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

  // ✅ Build map of existing langs per module
  const moduleLangMap: Record<string, Set<string>> = {};
  existingTerms?.forEach((term) => {
    if (!moduleLangMap[term.pageModule]) {
      moduleLangMap[term.pageModule] = new Set();
    }
    moduleLangMap[term.pageModule].add(term.language);
  });

  const availablePageModuleOptions = pageModuleOptions.filter(({ value }) => {
    const langs = moduleLangMap[value] || new Set();
    // show only if this module does NOT already have the selected language
    return selectedLanguage ? !langs.has(selectedLanguage) : true;
  });

  // ✅ Group back for Select display
  const groupedOptions: Record<string, string[]> =
    availablePageModuleOptions.reduce((acc, { group, value }) => {
      if (!acc[group]) acc[group] = [];
      acc[group].push(value);
      return acc;
    }, {} as Record<string, string[]>);

  // Reset pageModule when type changes
  useEffect(() => {
    form.setValue("pageModule", "");
  }, [selectedType]);

  // ---------------- Mutation ----------------
  const queryClient = useQueryClient();
  const mutation = useMutation({
    onMutate: () =>
      toast.loading("Creating Terms and Conditions...", { id: "create-terms" }),
    mutationFn: (data: ITermsAndConditionsRequest) =>
      createTermsAndConditions(data),
    onSuccess: (success) => {
      form.reset({ type: "Applicant" });
      toast.dismiss("create-terms");
      queryClient.invalidateQueries({ queryKey: ["TermsAndConditionsData"] });
      toast.success(success.message);
      onOpenChange(false);
    },
    onError: (error) => {
      toast.dismiss("create-terms");
      toast.error(error.message);
    },
  });

  const onSubmit = (data: ITermsAndConditionsRequest) => {
    mutation.mutate({
      ...data,
      content: form.getValues("content"),
    });
  };

  // ---------------- Watch Language ----------------
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "language" && value.language) {
        setLanguage(value.language);
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // ---------------- JSX ----------------
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[50vw] h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Terms and Conditions</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-3 gap-2">
              {/* Language */}
              <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Language <Label className="text-red-500">*</Label>
                    </FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Language" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {["English", "Korean", "Chinese", "Japanese"].map(
                              (lang) => (
                                <SelectItem key={lang} value={lang}>
                                  {lang}
                                </SelectItem>
                              )
                            )}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Type */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Type <Label className="text-red-500">*</Label>
                    </FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="Applicant">Applicant</SelectItem>
                            <SelectItem value="Client">Client</SelectItem>
                            <SelectItem value="Website">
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

              {/* Modules */}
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
                                  <SelectItem key={value} value={value}>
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

            {/* Title */}
            <div className="grid grid-cols-2 mt-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Title <Label className="text-red-500">*</Label>
                    </FormLabel>
                    <FormControl>
                      <Input
                        disabled={!language}
                        placeholder="Title"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Content */}
            <div className="mt-4">
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Content <Label className="text-red-500">*</Label>
                    </FormLabel>
                    <FormControl>
                      <div className="my-editor">
                        <Editor
                          disabled={!language}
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
                              height: "60vh",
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
                              width: "100%",
                              zIndex: 3,
                              background: "white",
                            }}
                          />
                        </Editor>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="mt-4">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddTermsAndConditionsDialog;
