import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { registerPage } from "@/services/admin/pagemaster/pagemaster-service";
import { IPageMasterRequest } from "@/models/adminModels/pagemaster";
import { toast } from "sonner";

interface CreatePageDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

// Form validation schemas
// const subFormSchema = z.object({
//   subPageName: z.string().min(1, "Sub page name is required"),
//   subPageUrl: z.string().min(1, "Sub page url is required"),
// });

const formSchema = z.object({
  pageName: z.string().min(1, "Page name is required"),
  pageModule: z.string().min(1, "Page module name is required"),
  permissionName: z.string(), //.min(1, "Permission name is required"),
  pageUrl: z.string().min(1, "Page url is required"),
  role: z.string().min(1, "Please select a role."),
  mustBeAuthorized: z.boolean(),
  hasSubModule: z.boolean(),
  requestSubPageMaster: z
    .array(
      z.object({
        subPageName: z.string().optional(),
        subPageUrl: z.string().optional(),
        subPageIndex: z.string().optional(),
        permissionName: z.string().optional(),
        mustBeAuthorized: z.boolean(),
      })
    )
    .optional(),
});

const CreatePageDialog = ({ isOpen, onOpenChange }: CreatePageDialogProps) => {
  const [subModule, setSubModule] = useState<boolean>(false);
  const queryClient = useQueryClient();

  // Mutation for registering the page
  const mutation = useMutation({
    mutationFn: (data: IPageMasterRequest) => registerPage(data),
    onSuccess: async () => {
      console.log("success");
      toast.success("Page was added!");
      await queryClient.invalidateQueries({ queryKey: ["pageData"] });
      await queryClient.invalidateQueries({ queryKey: ["authorizedPages"] });
      await queryClient.refetchQueries({
        queryKey: ["pageData"],
      });
      await queryClient.refetchQueries({
        queryKey: [, "authorizedPages"],
      });
      onOpenChange(false);
    },
    onError: (error: any) => {
      alert(`Registering page failed. Error: ${error.message}`);
    },
  });

  // Define form default values and initialize react-hook-form
  type RegistrationFormValues = z.infer<typeof formSchema>;
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pageName: "",
      pageModule: "",
      permissionName: "",
      pageUrl: "",
      role: "",
      mustBeAuthorized: false,
      hasSubModule: false,
      requestSubPageMaster: [
        {
          subPageName: "",
          subPageUrl: "",
          subPageIndex: "",
          permissionName: "",
          mustBeAuthorized: false,
        },
      ],
    },
  });

  // // Whenever subModule state changes, update the form's hasSubModule value.
  // useEffect(() => {
  //   form.setValue("hasSubModule", subModule);
  // }, [subModule, form]);

  // Form submission event
  const onSubmit = (data: IPageMasterRequest) => {
    console.log("Form data:", data);
    const registerPagePayload: IPageMasterRequest = {
      pageName: data.pageName,
      pageModule: data.pageModule,
      permissionName: data.permissionName,
      pageUrl: data.pageUrl,
      mustBeAuthorized: data.mustBeAuthorized,
      hasSubModule: data.hasSubModule,
      role: data.role,
      subPageMastersDto: data.requestSubPageMaster?.map((subPage) => ({
        subPageName: subPage.subPageName,
        subPageUrl: subPage.subPageUrl,
        subPageIndex: subPage.subPageIndex,
        permissionName: subPage.permissionName,
        mustBeAuthorized: subPage.mustBeAuthorized,
      })),
    };

    console.log("Payload:", registerPagePayload);
    mutation.mutate(registerPagePayload);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 pr-0 max-w-xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Add Page</DialogTitle>
        <ScrollArea
          className="max-h-[600px] overflow-y-auto grid grid-cols gap-3 pr-6"
          viewportRef={null}
        >
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 text-foreground px-2"
            >
              {/* Page Name */}
              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="pageName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter page name"
                          {...field}
                          className={
                            form.formState.errors.pageName?.message
                              ? "border-destructive"
                              : ""
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Page Module Name */}
              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="pageModule"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Module Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter page module"
                          {...field}
                          className={
                            form.formState.errors.pageModule?.message
                              ? "border-destructive"
                              : ""
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Page Module Name */}
              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="permissionName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Permission Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter permission name  "
                          {...field}
                          className={
                            form.formState.errors.permissionName?.message
                              ? "border-destructive"
                              : ""
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Must be authorized Checkbox */}
              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="mustBeAuthorized"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) => {
                              field.onChange(checked);
                            }}
                          />
                          <FormLabel>
                            Has control access for this page?
                          </FormLabel>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Page URL */}
              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="pageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Url</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter page url"
                          {...field}
                          className={
                            form.formState.errors.pageUrl?.message
                              ? "border-destructive"
                              : ""
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Role Selection */}
              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            className={
                              form.formState.errors.role?.message
                                ? "border-destructive"
                                : ""
                            }
                          >
                            <SelectValue placeholder="Role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel className="bg-slate-200">
                                Admin Page
                              </SelectLabel>
                              <SelectItem value="SuperAdmin">
                                Super Admin
                              </SelectItem>
                              <SelectItem value="Admin">Admin</SelectItem>
                              <SelectItem value="Moderator">
                                Moderator
                              </SelectItem>
                            </SelectGroup>
                            <SelectGroup>
                              <SelectLabel className="bg-slate-200">
                                Client Page
                              </SelectLabel>
                              <SelectItem value="Client">Client</SelectItem>
                            </SelectGroup>
                            <SelectGroup>
                              <SelectLabel className="bg-slate-200">
                                Applicant Page
                              </SelectLabel>
                              <SelectItem value="Applicant">
                                Applicant
                              </SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Has Sub Module Checkbox */}
              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="hasSubModule"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) => {
                              field.onChange(checked);
                              setSubModule(checked);
                            }}
                          />
                          <FormLabel>Has a sub module?</FormLabel>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Render Sub Module Fields if subModule is true */}
              {subModule &&
                form.watch("requestSubPageMaster")?.map((_, index) => (
                  <div className="mt-4 flex flex-col gap-y-2" key={index}>
                    <FormField
                      control={form.control}
                      name={`requestSubPageMaster.${index}.subPageName`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sub Module Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter sub module name"
                              {...field}
                              className={
                                form.formState.errors.requestSubPageMaster?.[
                                  index
                                ]?.subPageName
                                  ? "border-destructive"
                                  : ""
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`requestSubPageMaster.${index}.subPageIndex`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sub Page Index</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter sub module name"
                              {...field}
                              className={
                                form.formState.errors.requestSubPageMaster?.[
                                  index
                                ]?.subPageIndex
                                  ? "border-destructive"
                                  : ""
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`requestSubPageMaster.${index}.permissionName`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Permission Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter sub module name"
                              {...field}
                              className={
                                form.formState.errors.requestSubPageMaster?.[
                                  index
                                ]?.permissionName
                                  ? "border-destructive"
                                  : ""
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Must be authorized Checkbox */}
                    <FormField
                      control={form.control}
                      name={`requestSubPageMaster.${index}.mustBeAuthorized`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={(checked) => {
                                  field.onChange(checked);
                                }}
                              />
                              <FormLabel>
                                Has control access for this page?
                              </FormLabel>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`requestSubPageMaster.${index}.subPageUrl`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sub Page URL</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter sub page URL"
                              {...field}
                              className={
                                form.formState.errors.requestSubPageMaster?.[
                                  index
                                ]?.subPageUrl
                                  ? "border-destructive"
                                  : ""
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                ))}

              <DialogFooter>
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
                  {/* <Button variant="default" type="submit">
                    {mutation.isPending ? (
                      <>
                        Saving...
                        <Spinner size="small" className="ml-2 text-slate-300" />
                      </>
                    ) : (
                      "Save"
                    )}
                      
                  </Button> */}
                  <Button variant="default" type="submit">
                    Save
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

export default CreatePageDialog;
