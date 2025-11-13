import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import AlertConfirmationDialog from "./AlertConfirmationDialog";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Position } from "@/models/adminModels/positionmaster";
import {
  getPositionById,
  updatePosition,
} from "@/services/admin/positionmaster/positionmaster-service";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Switch } from "@/components/ui/switch";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

interface UpdatePositionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  positionToUpdate: string | null;
}

const UpdatePositionDialog = ({
  isOpen,
  onOpenChange,
  positionToUpdate,
}: UpdatePositionDialogProps) => {
  const [isAlertConfirmationOpen, setIsAlertConfirmationOpen] = useState(false);
  const [invalidPos, setInvalidPos] = useState(false);
  const [data, setData] = useState<Position | null>(null);
  const [loading, setIsLoading] = useState<boolean>(true);
  const [toggle, isToggle] = useState<boolean>(false);
  const formSchema = z.object({
    position: z.string({
      required_error: "Employee Id is required",
    }),
    positionId: z.string(),
    status: z.boolean().optional(),
  });

  {
    /* form validation */
  }
  type RegistrationFormValues = z.infer<typeof formSchema>;
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      positionId: "",
      position: "",
      status: undefined,
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      //if(!positionToUpdate) return;
      try {
        setIsLoading(true);
        const res = await getPositionById(positionToUpdate);
        if (res) {
          setData(res);
          form.setValue("positionId", res.positionId);
          form.setValue("position", res.position);
          form.setValue("status", res.status);
        }
      } catch (error) {
        console.error("Failed to fetch position data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (isOpen) {
      fetchData();
    }
  }, [positionToUpdate, isOpen]);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: updatePosition,
    onSuccess: (success: any) => {
      console.log(success);
      toast.success(success.message);
      queryClient.invalidateQueries({ queryKey: ["positionData"] });
      form.reset();
      onOpenChange(false);
    },
    onError: (error: any) => {
      if (error.code == "ERR_BAD_REQUEST") {
        toast.warning(error.response.data.message);
      } else {
        toast.error(error.message);
      }
    },
  });
  const onSubmit = (formData: RegistrationFormValues) => {
    if (!data) return;

    // Check if no changes were made
    const noChanges =
      formData.position === data.position && formData.status === data.status;

    if (noChanges) {
      toast.warning("No changes detected.");
      return;
    }

    // Empty validation
    if (!formData.position || formData.position.trim() === "") {
      toast.warning("Position name was empty!");
      setInvalidPos(true);
      return;
    }

    setInvalidPos(false);

    const updatedPosition: Position = {
      positionId: formData.positionId,
      position: formData.position.trim(),
      status: formData.status ?? false,
    };

    mutation.mutate(updatedPosition);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Update Position Details</DialogTitle>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4 text-foreground px-2"
        >
          <Form {...form}>
            {/* New User Information */}
            <div className="flex flex-col space-y-2">
              <FormField
                control={form.control}
                name="position"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Position Name </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter position name"
                        {...field}
                        className={`border ${
                          invalidPos
                            ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                            : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                        }`}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className=" flex-col space-y-2 hidden">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Toggle Status </FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        defaultChecked={false}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              {/* Send and Cancel Buttons */}
              <div className="flex justify-end space-x-2 mt-6">
                <Button
                  variant="ghost"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenChange(false);
                  }}
                >
                  Cancel
                </Button>
                {/* Alert Dialog Confirmation */}
                <Button
                  variant="default"
                  type="submit"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? (
                    <>
                      Saving...
                      <Spinner size="small" className="ml-2 text-slate-300" />
                    </>
                  ) : (
                    "Save"
                  )}
                </Button>
              </div>
            </DialogFooter>
          </Form>
        </form>
        <AlertConfirmationDialog
          isOpen={isAlertConfirmationOpen}
          onOpenChange={setIsAlertConfirmationOpen}
        />
      </DialogContent>
    </Dialog>
  );
};

export default UpdatePositionDialog;
