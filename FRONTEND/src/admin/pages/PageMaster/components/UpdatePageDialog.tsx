import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Position } from "@/models/adminModels/positionmaster";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";

import {
  getPageMasterByPageName,
  updatePage,
} from "@/services/admin/pagemaster/pagemaster-service";
import { IPageMasterRequest } from "@/models/adminModels/pagemaster";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

interface UpdatePageDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  pageId: number | null;
}

const UpdatePageDialog = ({
  isOpen,
  onOpenChange,
  pageId,
}: UpdatePageDialogProps) => {
  const [isAlertConfirmationOpen, setIsAlertConfirmationOpen] = useState(false);
  const [data, setData] = useState<Position | null>(null);
  const [loading, setIsLoading] = useState<boolean>(true);
  const [toggle, isToggle] = useState<boolean>(false);
  const [subModules, setSubModules] = useState<
    { subPageName: string; subPageUrl: string }[]
  >([]);

  const queryClient = useQueryClient();
  console.log(pageId);
  const formSchema = z.object({
    pageNumberID: z.number().optional(),
    pageName: z.string({}).min(1, "Page name is required"),
    pageModule: z.string({}).min(1, "Page module name is required"),
    permissionName: z.string({}).optional(),
    pageUrl: z.string({}).min(1, "Page url is required"),
    role: z.string({}).min(1, "Please select a role."),
    mustBeAuthorized: z.boolean().optional(),
    hasSubModule: z.boolean().optional(),
    subModules: z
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

  {
    /* form validation */
  }
  type RegistrationFormValues = z.infer<typeof formSchema>;
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pageName: "",
      pageModule: "",
      role: "",
      mustBeAuthorized: false,
      hasSubModule: false,
      subModules: [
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
  useEffect(() => {
    const fetchData = async () => {
      if (!isOpen || !pageId) return;

      try {
        setIsLoading(true);
        const res = await getPageMasterByPageName(pageId);

        if (res) {
          console.log(res);
          const formattedSubModules =
            res.responseSubPageMasterDtos?.map((sub) => ({
              subPageName: sub.subPageName,
              subPageUrl: sub.subPageUrl,
            })) || [];
          setSubModules(formattedSubModules);
          // Reset form values with fetched data
          form.reset({
            pageName: res.pageName || "",
            pageModule: res.pageModule || "",
            pageUrl: res.pageUrl || "",
            mustBeAuthorized: res.mustBeAuthorized,
            hasSubModule: res.hasSubModule || false,
            role: res.role || "",
            subModules:
              res.responseSubPageMasterDtos?.map((sub) => ({
                subPageName: sub.subPageName || "",
                subPageUrl: sub.subPageUrl || "",
                subPageIndex: sub.subPageIndex || "",
                permissionName: sub.permissionName || "",
                mustBeAuthorized: sub.mustBeAuthorized,
              })) || [],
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
  }, [pageId, isOpen]);

  const mutation = useMutation({
    mutationFn: (data: IPageMasterRequest) => updatePage(data),
    onSuccess: async (data, variables, context) => {
      toast.success("Page was updated");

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
    onError(error, variables, context) {
      toast.error("An error occurred while updating.");
    },
  });
  const onSubmit = (data: RegistrationFormValues) => {
    console.log(data);
    const updatePage: IPageMasterRequest = {
      pageMasterId: pageId,
      pageName: data.pageName,
      pageUrl: data.pageUrl,
      pageModule: data.pageModule,
      permissionName: data.permissionName,
      mustBeAuthorized: data.mustBeAuthorized,
      hasSubModule: data.hasSubModule,
      role: data.role,
      subPageMastersDto: data.subModules,
    };
    console.log(updatePage);
    mutation.mutate(updatePage);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className=" p-6 pr-0 max-w-xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Add Position</DialogTitle>
        {/* Add User Form */}
        <ScrollArea
          className="max-h-[700px] grid grid-cols gap-3 pr-6"
          viewportRef={null}
        >
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 text-foreground px-2"
            >
              {/* New User Information */}
              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="pageName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Name </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter page name"
                          {...field}
                          className={`${
                            form.formState.errors.pageName?.message &&
                            "border-destructive"
                          }`}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="pageModule"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Module Name </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter page module"
                          {...field}
                          className={`${
                            form.formState.errors.pageModule?.message &&
                            "border-destructive"
                          }`}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="permissionName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Permission Name </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter page module"
                          {...field}
                          className={`${
                            form.formState.errors.permissionName?.message &&
                            "border-destructive"
                          }`}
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
                          className={`${
                            form.formState.errors.pageName?.message &&
                            "border-destructive"
                          }`}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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
                            onCheckedChange={field.onChange}
                          />

                          <FormLabel>Has a sub module?</FormLabel>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger
                            className={`${
                              form.formState.errors.role?.message &&
                              "border-destructive"
                            }`}
                          >
                            <SelectValue placeholder="Role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel className="bg-slate-200">
                                Admin Page
                              </SelectLabel>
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

              <ScrollArea
                className="max-h-[300px] overflow-y-scroll pr-1"
                viewportRef={null}
              >
                {form.watch("hasSubModule") &&
                  form.watch("subModules").length > 0 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Submodules</h3>
                      {form
                        .watch("subModules")
                        .map((sub: any, index: number) => (
                          <>
                            <div
                              key={index}
                              className="grid grid-cols-2 gap-2 "
                            >
                              <FormField
                                control={form.control}
                                name={`subModules.${index}.subPageName`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Sub Page Name</FormLabel>
                                    <FormControl>
                                      <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={form.control}
                                name={`subModules.${index}.subPageUrl`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Sub Page URL</FormLabel>
                                    <FormControl>
                                      <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={form.control}
                                name={`subModules.${index}.subPageIndex`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Sub Page Index</FormLabel>
                                    <FormControl>
                                      <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={form.control}
                                name={`subModules.${index}.permissionName`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Permission Name</FormLabel>
                                    <FormControl>
                                      <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              {/* Must be authorized Checkbox */}
                              <FormField
                                control={form.control}
                                name={`subModules.${index}.mustBeAuthorized`}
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

                              <Button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  form.setValue(
                                    "subModules",
                                    form
                                      .getValues("subModules")
                                      ?.filter(
                                        (s) =>
                                          s.subPageIndex != sub.subPageIndex
                                      )
                                  );
                                }}
                                variant={"destructive"}
                              >
                                Remove
                              </Button>
                            </div>
                            <Separator className="h-[3px]" />
                          </>
                        ))}
                    </div>
                  )}
              </ScrollArea>

              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  form.setValue("subModules", [
                    ...form.getValues("subModules"),
                    {
                      subPageName: "",
                      subPageUrl: "",
                      subPageIndex: "",
                      permissionName: "",
                      mustBeAuthorized: false,
                    },
                  ]);
                  console.log(form.getValues("subModules"));
                }}
              >
                Add Sub Module
              </Button>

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

export default UpdatePageDialog;
