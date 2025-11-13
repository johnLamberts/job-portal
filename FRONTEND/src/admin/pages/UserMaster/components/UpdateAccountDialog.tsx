import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { IUpdateAdmin } from "@/models/adminModels/registration";
import {
  getUserById,
  requestPositionMaster,
  updateAdmin,
} from "@/services/admin/usermaster/registration";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";

interface UpdateAccountDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string | null;
}

const UpdateAccountDialog = ({
  isOpen,
  onOpenChange,
  userId,
}: UpdateAccountDialogProps) => {
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [isEditable, setIsEditable] = useState(false);
  const {
    data: positionData,
    isLoading,
    error,
    isError,
  } = useQuery({
    queryKey: ["positions"],
    queryFn: requestPositionMaster,
  });

  const {
    data: userData,
    isLoading: isLoadingUser,
    error: userError,
    isError: isUserError,
  } = useQuery({
    queryKey: ["userData", userId],
    queryFn: () => getUserById(userId),
    enabled: !!userId,
  });

  useEffect(() => {
    if (userData && !isLoadingUser) form.reset(userData);
  }, [userData, isLoadingUser]);

  const positionSchema = positionData
    ? z
        .enum(
          positionData.map((p: { positionId: string }) => p.positionId) as [
            string,
            ...string[]
          ]
        )
        .refine((val) => val !== "", {
          message: "Invalid position selected. Please choose a valid position.",
        })
    : z.enum([""]).refine((val) => val !== "", {
        message: "Position data is missing.",
      });

  const roleSchema = z.enum(["Admin", "Moderator", "SuperAdmin"], {
    message: "Please select a role",
  });
  const genderSchema = z.enum(["Male", "Female"], {
    message: "Please select a gender",
  });
  const statusSchema = z.enum(["1", "0"], {
    message: "Please select a status",
  });

  const formSchema = z
    .object({
      employeeId: z
        .string({ required_error: "Employee ID is required" })
        .min(1, "Minimum of 1 character required.")
        .max(10, "Maximum of 10 characters required."),
      firstName: z.string().min(2, {
        message: "Firstname must be at least 2 characters.",
      }),
      lastName: z.string().min(2, {
        message: "Lastname must be at least 2 characters.",
      }),
      username: z
        .string()
        .min(6, { message: "Username must be at least 6 characters" })
        .max(256, { message: "Username maximum characters is 256" }),
      email: z.string().email({ message: "Incorrect email format." }),
      position: positionSchema,
      role: roleSchema,
      gender: genderSchema,
      status: z
        .union([z.boolean(), z.enum(["1", "0"])])
        .transform((val) => (val === true || val === "1" ? "1" : "0")),

      // optional if you don’t really use password in update
      password: z.string().optional(),
      confirmPassword: z.string().optional(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    });

  {
    /* mutation */
  }
  console.log(statusSchema.Values, "User data");
  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    onMutate: () => {
      toast.loading("updating account...", { id: "update-account" });
    },
    mutationFn: (updateUser: IUpdateAdmin) => updateAdmin(updateUser, userId),
    onSuccess: (success: any) => {
      if (success.message === "No changes detected.") {
        toast.dismiss("update-account");
        toast.warning(success.message);
        onOpenChange(false);
        return;
      } else {
        queryClient.invalidateQueries({ queryKey: ["adminData"] });
        toast.dismiss("update-account");
        toast.success(success.message);
        onOpenChange(false);
      }
    },
    onError: (error: any) => {
      toast.dismiss("update-account");
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach((err: string) => {
          toast.error(err);
        });
      } else {
        toast.error("An unknown error occurred.");
      }
    },
  });

  {
    /* form validation */
  }
  type RegistrationFormValues = z.infer<typeof formSchema>;
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeId: "",
      firstName: "",
      lastName: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
      position: "",
      role: "",
      gender: "",
      status: "",
    },
  });

  {
    /* events */
  }

  const onSubmit = (data: RegistrationFormValues, e: any) => {
    e.preventDefault();

    if (!userData) {
      toast.warning("No user data loaded.");
      return;
    }

    const updatedUser = {
      employeeId: data.employeeId,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      username: data.username,
      position: data.position,
      role: data.role,
      gender: data.gender,
      status: data.status,
    };

    const originalUser = {
      employeeId: userData.employeeId,
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      username: userData.username,
      position: userData.position,
      role: userData.role,
      gender: userData.gender,
      status: userData.status ? "1" : "0",
    };

    const noChanges =
      JSON.stringify(updatedUser) === JSON.stringify(originalUser);

    if (noChanges) {
      toast.warning("No changes detected.");
      return; // stop execution
    }

    // Proceed with update if there are changes
    const updateUser: IUpdateAdmin = updatedUser;
    // updateMutation.mutate(updateUser);
  };

  const handleTogglePasswordVisibility = () => {
    setIsPasswordVisible((prevState) => !prevState);
  };
  const handleToggleConfirmPasswordVisibility = () => {
    setIsConfirmPasswordVisible((prevState) => !prevState);
  };
  const handleIsEditable = () => {
    console.log("isEditable: ", isEditable);
    setIsEditable((prevState) => !prevState);
  };
  const handleCloseDialog = () => {
    setIsEditable(false);

    onOpenChange(false);
  };
  useEffect(() => {
    if (!isOpen) {
      setIsEditable(false);
    }
  }, [isOpen]);

  console.log(userData, "userData");
  return (
    <Dialog open={isOpen} onOpenChange={handleCloseDialog}>
      <DialogContent
        className=" p-6 pr-0 max-w-4xl rounded bg-background shadow-sm shadow-accent border border-accent"
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogTitle>Updating user</DialogTitle>
        {/* Add User Form */}
        <ScrollArea className="grid grid-cols gap-3 pr-6" viewportRef={null}>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="flex gap-4">
                {/* New User Information */}
                <div className="flex-1 p-4 flex flex-col gap-y-2">
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="employeeId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Employee ID{" "}
                            <Label className="text-red-500">*</Label>{" "}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter Employee ID"
                              {...field}
                              disabled={!isEditable}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Firstname <Label className="text-red-500">*</Label>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Juan"
                              {...field}
                              disabled={!isEditable}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Lastname <Label className="text-red-500">*</Label>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Dela Cruz"
                              {...field}
                              disabled={!isEditable}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Email Address{" "}
                            <Label className="text-red-500">*</Label>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="juandelacruz123@gmail.com"
                              {...field}
                              disabled={!isEditable}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Username <Label className="text-red-500">*</Label>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="juandelacruz12"
                              {...field}
                              disabled={!isEditable}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                <div className="flex-1 flex flex-col gap-y-2 p-4">
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Gender <Label className="text-red-500">*</Label>
                          </FormLabel>
                          <FormControl>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                              disabled={!isEditable}
                            >
                              <SelectTrigger className="">
                                <SelectValue placeholder="Select Gender" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {/* <SelectLabel>Role</SelectLabel> */}
                                  <SelectItem
                                    value="Male"
                                    className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                  >
                                    Male
                                  </SelectItem>
                                  <SelectItem
                                    value="Female"
                                    className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                  >
                                    Female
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

                  <div className="flex flex-col space-y-2">
                    <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Role <Label className="text-red-500">*</Label>
                          </FormLabel>
                          <FormControl>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                              disabled={!isEditable}
                            >
                              <SelectTrigger className="">
                                <SelectValue placeholder="Select Role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {/* <SelectLabel>Role</SelectLabel> */}
                                  <SelectItem
                                    value="SuperAdmin"
                                    className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                  >
                                    Super Admin
                                  </SelectItem>
                                  <SelectItem
                                    value="Admin"
                                    className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                  >
                                    Admin
                                  </SelectItem>
                                  <SelectItem
                                    value="Moderator"
                                    className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                  >
                                    Moderator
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

                  <div className="flex flex-col space-y-2">
                    <FormField
                      control={form.control}
                      name="position"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Position <Label className="text-red-500">*</Label>
                          </FormLabel>
                          <FormControl>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                              disabled={!isEditable}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select Company Position" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {/* <SelectLabel>Role</SelectLabel> */}
                                  {isLoading ? (
                                    <div className="px-3 py-2 text-gray-500">
                                      Loading...
                                    </div>
                                  ) : isError ? (
                                    <div className="px-3 py-2 text-red-500">
                                      Error loading positions
                                    </div>
                                  ) : (
                                    positionData?.map((position) => (
                                      <SelectItem
                                        className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                        key={position?.position}
                                        value={position?.positionId}
                                      >
                                        {position?.position}
                                      </SelectItem>
                                    ))
                                  )}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex flex-col space-y-2">
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Status <Label className="text-red-500">*</Label>
                          </FormLabel>
                          <FormControl>
                            <Select
                              value={field.value == true ? "1" : "0"}
                              onValueChange={field.onChange}
                              disabled={
                                !isEditable ||
                                userId == "a2de66c4-0c3f-4f8d-af23-4b0a3f448a79"
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectItem
                                    value="1"
                                    className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                  >
                                    Active{" "}
                                  </SelectItem>
                                  <SelectItem
                                    value="0"
                                    className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                  >
                                    Inactive{" "}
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
                </div>
              </div>
              <DialogFooter>
                <div className="flex items-center justify-between mt-6">
                  {/* Toggle Switch at the far left */}
                  <div className="absolute left-0 flex items-center space-x-2">
                    <Switch
                      id="isEdit"
                      onClick={handleIsEditable}
                      checked={isEditable}
                    />
                    <Label htmlFor="isEdit">Edit</Label>
                  </div>

                  {/* Buttons on the right */}
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenChange(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="default"
                      type="submit"
                      disabled={updateMutation.isPending || !isEditable}
                    >
                      Save
                    </Button>
                  </div>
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

export default UpdateAccountDialog;
