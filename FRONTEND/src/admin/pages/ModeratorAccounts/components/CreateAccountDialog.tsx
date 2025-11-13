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
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, EyeOff } from "lucide-react";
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
import { useMutation } from "@tanstack/react-query";
import { RegisterAdmin } from "@/models/adminModels/registration";
import { Spinner } from "@/components/ui/spinner";
import {
  registerAdmin,
  requestPositionMaster,
} from "@/services/admin/usermaster/registration";
import { PositionMaster } from "@/models/adminModels/positionmaster";
interface CreateAccountDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}
const positionSchema = z.enum(["1", "2", "3", "4", "5"], {
  message: "Please select a position",
});
const roleSchema = z.enum(["Admin", "Moderator"], {
  message: "Please select a role",
});
const genderSchema = z.enum(["Male", "Female"], {
  message: "Please select a gender",
});
const formSchema = z
  .object({
    employeeId: z.string({
      required_error: "Employee Id is required",
    }),
    firstname: z.string().min(2, {
      message: "Firstname must be at least 2 characters.",
    }),
    lastname: z.string().min(2, {
      message: "Lastname must be at least 2 characters.",
    }),
    username: z
      .string()
      .min(2, {
        message: "Username must be at least 2 characters",
      })
      .max(10, {
        message: "Username maximum characters is 10",
      }),
    email: z.string().email({
      message: "Incorrect email format.",
    }),
    password: z.string().min(5, {
      message: "Password must be at least 5 characters",
    }),
    confirmPassword: z.string().min(5, {
      message: "Confirm password must be at least 5 characters",
    }),

    positionId: positionSchema,
    role: roleSchema,
    gender: genderSchema,
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        message: "Passwords do not match.",
        path: ["confirmPassword"], // Points to the confirmPassword field
      });
    }
  });

const CreateAccountDialog = ({
  isOpen,
  onOpenChange,
}: CreateAccountDialogProps) => {
  const [roleType, setRoleType] = useState("Moderator");
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [positions, setPositions] = useState([]);
  const [selectPosition, setSelectPosition] = useState<PositionMaster[]>([]);

  {
    /* mutation */
  }
  const mutation = useMutation({
    mutationFn: registerAdmin,
    onSuccess: () => {},
    onError: (error) => {
      alert(`Registration failed. Error: ${error.message} `);
    },
  });

  const positionMutation = useMutation({
    mutationFn: requestPositionMaster,
    onSuccess: (data) => {
      console.log(data);
      setPositions(data);
    },
    onError: (error) => {
      alert(`Fetching positions failed. Error: ${error.message}`);
    },
  });

  useEffect(() => {
    positionMutation.mutate();
  }, []);

  {
    /* form validation */
  }
  type RegistrationFormValues = z.infer<typeof formSchema>;
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeId: "",
      firstname: "",
      lastname: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
      positionId: "1",
      role: "Admin",
      gender: "Male",
    },
  });

  {
    /* events */
  }
  const onSubmit = (data: RegistrationFormValues) => {
    console.log(data);
    const registerAdmin: RegisterAdmin = {
      appUserId: "",
      employeeId: data.employeeId,
      firstname: data.firstname,
      lastname: data.lastname,
      email: data.email,
      username: data.username,
      password: data.password,
      confirmPassword: data.confirmPassword,
      positionId: parseInt(data.positionId),
      role: data.role,
      gender: data.gender,
    };
    console.log(registerAdmin);
    mutation.mutate(registerAdmin);
  };
  const handleTogglePasswordVisibility = () => {
    setIsPasswordVisible((prevState) => !prevState);
  };
  const handleToggleConfirmPasswordVisibility = () => {
    setIsConfirmPasswordVisible((prevState) => !prevState);
  };

  function handleSelectChange(
    event: MouseEvent<HTMLButtonElement, MouseEvent>
  ): void {
    throw new Error("Function not implemented.");
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className=" p-6 pr-0 max-w-4xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Add Internal User</DialogTitle>
        {/* Add User Form */}
        <ScrollArea className="grid grid-cols gap-3 pr-6">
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
                          <FormLabel>Employee Id </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter Employeee Id"
                              {...field}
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
                      name="firstname"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Firstname</FormLabel>
                          <FormControl>
                            <Input placeholder="Juan" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="lastname"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lastname</FormLabel>
                          <FormControl>
                            <Input placeholder="Dela Cruz" {...field} />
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
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="juandelacruz123@gmail.com"
                              {...field}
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
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input placeholder="juandelacruz12" {...field} />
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
                          <FormLabel>Gender</FormLabel>
                          <FormControl>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className="">
                                <SelectValue placeholder="Select Gender" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectLabel>Role</SelectLabel>
                                  <SelectItem value="Male">Male</SelectItem>
                                  <SelectItem value="Female">Female</SelectItem>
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
                          <FormLabel>Role</FormLabel>
                          <FormControl>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className="">
                                <SelectValue placeholder="Select Role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectLabel>Role</SelectLabel>
                                  <SelectItem value="Admin">Admin</SelectItem>
                                  <SelectItem value="Moderator">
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
                      name="positionId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Position</FormLabel>
                          <FormControl>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select Company Position" />
                              </SelectTrigger>
                              <SelectContent>
                                {positionMutation.isPending ? (
                                  <SelectGroup>Loading...</SelectGroup>
                                ) : positionMutation.isError ? (
                                  <SelectGroup>
                                    Error loading positions
                                  </SelectGroup>
                                ) : (
                                  positions.map((position) => (
                                    <SelectItem
                                      key={position.positionId}
                                      value={position.positionId}
                                    >
                                      {position.position}
                                    </SelectItem>
                                  ))
                                )}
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
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <div className="relative">
                            {/* FormControl with Input inside */}
                            <FormControl>
                              <Input
                                type={isPasswordVisible ? "text" : "password"}
                                {...field}
                                placeholder="Enter your password"
                                className="pr-10" // Padding right to make space for the button
                              />
                            </FormControl>

                            {/* Password visibility toggle button inside input */}
                            <button
                              type="button"
                              onClick={handleTogglePasswordVisibility}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
                            >
                              {isPasswordVisible ? <Eye /> : <EyeOff />}
                            </button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex flex-col space-y-2">
                    <FormField
                      control={form.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <div className="relative">
                            {/* FormControl with Input inside */}
                            <FormControl>
                              <Input
                                type={
                                  isConfirmPasswordVisible ? "text" : "password"
                                }
                                {...field}
                                placeholder="Enter your Confirm password"
                                className="pr-10" // Padding right to make space for the button
                              />
                            </FormControl>

                            {/* Password visibility toggle button inside input */}
                            <button
                              type="button"
                              onClick={handleToggleConfirmPasswordVisibility}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
                            >
                              {isConfirmPasswordVisible ? <Eye /> : <EyeOff />}
                            </button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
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
      <EmailAlertDialogOpen
        isOpen={isAlertDialogOpen}
        onOpenChange={setIsAlertDialogOpen}
      />
    </Dialog>
  );
};

export default CreateAccountDialog;
