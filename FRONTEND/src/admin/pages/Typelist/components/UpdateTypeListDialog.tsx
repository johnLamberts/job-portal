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
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Checkbox } from "@/components/ui/checkbox";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTypeList, getTypeListById, updateTypeList } from "@/services/admin/typelist/typelist-service";
import { toast } from "@/hooks/use-toast";

interface UpdateTypeListDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    id: number;
}



const UpdateTypeListDialog = ({ isOpen, onOpenChange, id }: UpdateTypeListDialogProps) => {
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [type, setType] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const queryClient = useQueryClient();

  const formSchema = z.object({
    id: z.number().optional(),
    name: z.string().nonempty(),
    isActive: z.boolean(),
});

type RegistrationFormValues = z.infer<typeof formSchema>;
const form = useForm<RegistrationFormValues>({
  resolver: zodResolver(formSchema),
  defaultValues: {
    id: id,
    name: "",
    isActive: false,
  },
});


    useEffect(() => {
        const fetchData = async () => {
            if (!isOpen || !id) return;
        
            try {
            //setIsLoading(true);
            const res = await getTypeListById(id);
        
            if (res) {
                console.log(res);
                // Reset form values with fetched data
                form.reset({
                name: res.name,
                isActive: res.isActive,
                });
        
                console.log("Form after reset:", form.getValues());
            }
            } catch (error) {
            console.error("Failed to fetch position data:", error);
            } finally {
            setIsLoading(false);
            }
    };
    fetchData();
    }, [id, isOpen]);


    const updateMutation = useMutation({
        mutationFn: updateTypeList,
        onSuccess: (data, variables, context) => {
          alert("success")
          onOpenChange(false);
          queryClient.invalidateQueries({ queryKey: ["typeListData"] });
        },
        onError: (error) => {
          alert(`error on update: ${error.message}`);
        }
    });
     
    const onSubmit = (data: RegistrationFormValues) => {
        console.log("onSubmit", data);
        const updateType: TypeListModel = {
            id: id,
            name: data.name,
            isActive: data.isActive,
        };
        console.log(updateType);
        updateMutation.mutate(updateType);
    }

    const currentFormValues = useWatch(form);

    console.log(form.formState.errors);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className=" p-6 pr-0 max-w-xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Update Type</DialogTitle>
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
                        disabled={updateMutation.isPending}
                        >
                        {updateMutation.isPending ? (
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
export default UpdateTypeListDialog;