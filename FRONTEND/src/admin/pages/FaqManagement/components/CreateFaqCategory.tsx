import { Button } from "@/components/ui/button";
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
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { IFaqCategory } from "@/models/adminModels/Ifaq";
import { insertFaqCategory } from "@/services/admin/faq/faq-service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  targetUser: string;
};

const faqCategorySchema = z.object({
  categoryName: z.string().nonempty("Category name is required"),
});

const CreateFaqCategory = ({ isOpen, onOpenChange, targetUser }: Props) => {
  const form = useForm<IFaqCategory>({
    resolver: zodResolver(faqCategorySchema),
    defaultValues: {
      categoryName: "",
    },
  });

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: insertFaqCategory,
    onMutate: () => {
      toast.loading("Creating FAQ category...", { id: "create-faq-category" });
    },
    onSuccess: async () => {
      toast.dismiss("create-faq-category");
      toast.success("FAQ Category saved successfully!");
      await queryClient.invalidateQueries({ queryKey: ["FaqsData"] });
      await queryClient.invalidateQueries({ queryKey: ["FaqCategoryData"] });
      await queryClient.invalidateQueries({ queryKey: ["SelectCategoryData"] });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: AxiosError) => {
      console.error("Error inserting FAQ:", error.response);
      toast.error(error.response?.data.message);
      toast.dismiss("create-faq-category");
    },
  });

  const onSubmit = (data: IFaqCategory) => {
    mutation.mutate({
      categoryName: data.categoryName,
      targetUser, // if your API expects targetUser
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-md rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogHeader>
          <DialogTitle>Create FAQ Category</DialogTitle>
          <DialogDescription className="text-muted-foreground italic" />
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4 text-foreground"
          >
            <div className="flex flex-col space-y-2">
              <DialogDescription className="text-base font-semibold text-muted-foreground flex gap-3">
                Target End-User: {targetUser}
              </DialogDescription>
            </div>

            <FormField
              control={form.control}
              name="categoryName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-muted-foreground">
                    New FAQ Category{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      id="newcategory"
                      placeholder="Enter new FAQ Category name..."
                      className="text-muted-foreground"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-3">
              <Button type="submit" disabled={mutation.status === "pending"}>
                {mutation.status === "pending" ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateFaqCategory;
