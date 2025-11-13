import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertFaqDialog } from "@/services/admin/faq/faq-service";
import { ICreateFaqRequest } from "@/models/adminModels/Ifaq";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import CreateFaqCategory from "./CreateFaqCategory";
import { useEffect, useState } from "react";
import Editor from "react-simple-wysiwyg";
import { PlusCircle } from "lucide-react";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentActiveFaqTab: string;
  data: any;
};

// Zod schema
const faqDialogSchema = z.object({
  categoryName: z.string().nonempty("Category is required"),
  question: z.string().nonempty("Question is required"),
  // answer: z.string().nonempty("Answer is required"),
  answer: z
    .string()
    .min(1, { message: "Answer is required" })
    // .transform((val) => val.replace(/<[^>]*>/g, "").trim()),
    .transform((val) => val.trim()),
});

const CreateFaqDialog = ({
  isOpen,
  onOpenChange,
  currentActiveFaqTab,
  data,
}: Props) => {
  const form = useForm<ICreateFaqRequest>({
    resolver: zodResolver(faqDialogSchema),
    defaultValues: {
      categoryName: "",
      question: "",
      answer: "",
    },
  });

  const [selectedTargetUser, setSelectedTargetUser] =
    useState(currentActiveFaqTab);
  const [isCreateFaqCategoryDialogOpen, setIsCreateFaqCategoryDialogOpen] =
    useState(false);

  const filteredCategories = data.filter(
    (category: any) =>
      category.targetUser?.toLowerCase() === selectedTargetUser.toLowerCase()
  );

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: insertFaqDialog,
    onMutate: () => {
      toast.loading("Creating FAQ...", { id: "create-faq" });
    },
    onSuccess: async () => {
      toast.dismiss("create-faq");
      toast.success("FAQ saved successfully!");
      await queryClient.invalidateQueries({ queryKey: ["FaqsData"] });
      await queryClient.invalidateQueries({ queryKey: ["FaqCategoryData"] });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: Error) => {
      console.error("Error inserting FAQ:", error);
      toast.error("Failed to insert FAQ.");
      toast.dismiss("create-faq");
    },
  });

  const onSubmit = (data: ICreateFaqRequest) => {
    mutation.mutate({
      targetUser: selectedTargetUser,
      categoryName: data.categoryName,
      question: data.question,
      answer: data.answer,
    });
  };

  useEffect(() => {
    if (isOpen) {
      const toolbar = document.querySelector(".rsw-toolbar");
      const editor = document.querySelector(".rsw-editor");
      const content = document.querySelector(".rsw-ce");

      if (toolbar) {
        toolbar.classList.add(
          "sticky",
          "top-0",
          "z-100",
          "bg-white",
          "border-b",
          "border-border"
        );
      }

      if (editor) {
        editor.classList.add("flex", "flex-col", "h-full");
      }

      if (content) {
        content.classList.add("flex-1", "overflow-y-auto", "p-2", "h-full");
      }
    }
  }, [isOpen]);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent w-auto h-auto">
          <DialogTitle>Create FAQ Item</DialogTitle>
          <DialogDescription className="text-muted-foreground italic"></DialogDescription>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 text-foreground"
            >
              {/* Target User */}
              <div className="flex flex-col space-y-2 w-[95%]">
                <Label className="text-sm font-medium text-muted-foreground flex gap-1">
                  Target End-User
                </Label>
                <Select
                  defaultValue={selectedTargetUser}
                  onValueChange={setSelectedTargetUser}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select target user" />
                  </SelectTrigger>
                  <SelectContent>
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
                      Employer
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* FAQ Category */}
              <FormField
                control={form.control}
                name="categoryName"
                render={({ field }) => (
                  <FormItem className="w-[95%]">
                    <FormLabel>
                      FAQ Category <Label className="text-red-500">*</Label>
                    </FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={(value) => {
                          if (value === "Others") {
                            setIsCreateFaqCategoryDialogOpen(true);
                            field.onChange("");
                          } else {
                            field.onChange(value);
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select FAQ Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredCategories.map((selectItem: any) => (
                            <SelectItem
                              className="cursor-pointer hover:bg-gray-500 hover:text-white"
                              key={selectItem.categoryID}
                              value={selectItem.categoryName}
                            >
                              {selectItem.categoryName}
                            </SelectItem>
                          ))}
                          <SelectItem
                            value="Others"
                            className="cursor-pointer hover:bg-gray-500 hover:text-white"
                          >
                            <div className="flex">
                              <PlusCircle
                                size={20}
                                className="text-green-400"
                              />
                              <p className="ml-1">Register new category</p>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Question */}
              <FormField
                control={form.control}
                name="question"
                render={({ field }) => (
                  <FormItem className="w-[95%]">
                    <FormLabel>
                      Question <Label className="text-red-500">*</Label>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter FAQ Question"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Answer */}
              <FormField
                control={form.control}
                name="answer"
                render={({ field }) => (
                  <FormItem className="w-[95%]">
                    {/* Header outside the scrollable area */}
                    <FormLabel className="mb-2">
                      Answer <Label className="text-red-500">*</Label>
                    </FormLabel>

                    <FormControl>
                      <div className="border border-input rounded-md resize-y h-[30vh] flex flex-col">
                        <div className="flex-1 overflow-y-auto">
                          <Editor
                            className="min-h-[25vh] max-h-[100%]"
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
                      </div>
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Footer */}
              <DialogFooter className="mt-4 w-[95%]">
                <Button
                  variant="ghost"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenChange(false);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={mutation.status === "pending"}>
                  {mutation.status === "pending" ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Create new FAQ Category Dialog */}
      <CreateFaqCategory
        isOpen={isCreateFaqCategoryDialogOpen}
        onOpenChange={setIsCreateFaqCategoryDialogOpen}
        targetUser={selectedTargetUser}
      />
    </>
  );
};

export default CreateFaqDialog;
