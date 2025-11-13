import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import EmailAlertDialogOpen from "./EmailAlertDialogOpen";
import { ScrollArea } from "@/components/ui/scroll-area";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Position } from "@/models/adminModels/positionmaster";
import { registerPosition } from "@/services/admin/positionmaster/positionmaster-service";
import { toast } from "sonner";
interface CreatePositionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const formSchema = z.object({
  position: z.string({
    required_error: "Employee Id is required",
  }),
  positionId: z.string(),
  status: z.boolean(),
});

const CreatePositionDialog = ({
  isOpen,
  onOpenChange,
}: CreatePositionDialogProps) => {
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [invalidPos, setInvalidPos] = useState(false);

  {
    /* mutation */
  }
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (data: Position) => registerPosition(data),
    onSuccess: (success: any) => {
      toast.success(success.message);
      queryClient.invalidateQueries({ queryKey: ["positionData"] });
      form.reset();
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.error(error.response.data.message);
    },
  });

  {
    /* form validation */
  }
  type RegistrationFormValues = z.infer<typeof formSchema>;
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      position: "",
      positionId: "",
      status: false,
    },
  });

  {
    /* events */
  }
  const onSubmit = (data: RegistrationFormValues) => {
    if (data.position == null || data.position == "") {
      toast.warning("Position name was empty!");
      setInvalidPos(true);
    } else {
      setInvalidPos(false);
      const registerPosition: Position = {
        position: data.position,
        positionId: "",
        status: false,
      };
      console.log(registerPosition);
      mutation.mutate(registerPosition);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className=" p-6 pr-0 max-w-xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Add Position</DialogTitle>
        {/* Add User Form */}
        <ScrollArea className="grid grid-cols gap-3 pr-6" viewportRef={null}>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 text-foreground px-2"
            >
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
                    // onClick={(e) => {
                    //   e.preventDefault();
                    //   setIsAlertDialogOpen(true);
                    //   /* Logic to send email */
                    //   onOpenChange(false);
                    // }}
                  >
                    {mutation.isPending ? <>Saving...</> : "Save"}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
      <EmailAlertDialogOpen
        isOpen={isAlertDialogOpen}
        onOpenChange={setIsAlertDialogOpen}
      />
    </Dialog>
  );
};

export default CreatePositionDialog;
