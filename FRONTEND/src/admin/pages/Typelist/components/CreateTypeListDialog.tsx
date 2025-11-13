import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { TypeListModel } from "@/models/adminModels/typelist";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Checkbox } from "@/components/ui/checkbox";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTypeList } from "@/services/admin/typelist/typelist-service";

interface CreateTypeListDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const formSchema = z.object({
    name: z.string().nonempty(),
    isActive: z.boolean(),
});

const CreateTypeListDialog = ({ isOpen, onOpenChange }: CreateTypeListDialogProps) => {
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [type, setType] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createTypeList,
    onSuccess: () => {
      console.log("success")
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["typeListData"] });
    },
    onError: (error) => {
      alert(`Fetching positions failed. Error: ${error.message}`);
    }
    });
  type RegistrationFormValues = z.infer<typeof formSchema>;
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      isActive: false,
    },
  });

  const onSubmit = (data: RegistrationFormValues) => {
    console.log(data);
    const registerTypeList: TypeListModel = {
      name: data.name,
      isActive: data.isActive,
    };
    mutation.mutate(registerTypeList);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className=" p-6 pr-0 max-w-xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Add Type</DialogTitle>
        {/* Add User Form */}
        <ScrollArea className="grid grid-cols gap-3 pr-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 text-foreground px-2">
              {/* New User Information */}
              <div className="flex flex-col space-y-2">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type List Name </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter type name" {...field} className={`${form.formState.errors.pageName?.message && "border-destructive"}`}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </div>
              
              <div className="flex flex-col space-y-2">
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="flex items-center gap-2">
                        <Checkbox 
                          checked={field.value}
                          onCheckedChange={field.onChange} 
                        />
                        <FormLabel>Active ?</FormLabel>
                      </div>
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
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
export default CreateTypeListDialog;