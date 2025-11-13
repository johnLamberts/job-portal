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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RegisterAdmin } from "@/models/adminModels/registration";
import {
  registerAdmin,
  requestPositionMaster,
} from "@/services/admin/usermaster/registration";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import clsx from "clsx";

const PasswordRequirements = [
  {
    key: 1,
    display: "Password must be 8 to 16 characters",
    test: (value: string) => value.length >= 8 && value.length <= 16,
  },
  {
    key: 2,
    display: "Password must contain at least one uppercase letter",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    key: 3,
    display: "Password must contain at least one lowercase letter",
    test: (value: string) => /[a-z]/.test(value),
  },
  {
    key: 4,
    display:
      "Password must contain at least one special character (@, $, !, %, *, ?, &)",
    test: (value: string) => /[@$!%*?&]/.test(value),
  },
  {
    key: 5,
    display: "Password must contain at least one digit (0-9)",
    test: (value: string) => /\d/.test(value),
  },
];

interface CreateAccountDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const CreateAccountDialog = ({
  isOpen,
  onOpenChange,
}: CreateAccountDialogProps) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);

  const {
    data: positionData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["positions"],
    queryFn: requestPositionMaster,
  });

  const validPositions = positionData?.map((p) => p.positionId) ?? [];

  // ✅ Define Zod schema
  const formSchema = z
    .object({
      employeeId: z
        .string()
        .min(1, "Employee ID is required")
        .max(10, "Maximum of 10 characters"),
      firstname: z.string().min(2, "Firstname must be at least 2 characters."),
      lastname: z.string().min(2, "Lastname must be at least 2 characters."),
      username: z
        .string()
        .min(6, "Username must be at least 6 characters")
        .max(256, "Maximum of 256 characters"),
      email: z.string().email("Incorrect email format."),
      password: z
        .string()
        .min(8)
        .max(16)
        .regex(/[A-Z]/)
        .regex(/[a-z]/)
        .regex(/[0-9]/)
        .regex(/[@$!%*?&]/),
      confirmPassword: z.string(),
      position: z
        .string()
        .min(1, "Position is required")
        .refine((val) => validPositions.includes(val), {
          message: "Please select a valid position",
        }),
      role: z.enum(["Admin", "Moderator"]),
      gender: z.enum(["Male", "Female"]),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    });

  type FormValues = z.infer<typeof formSchema>;
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeId: "",
      firstname: "",
      lastname: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      position: "",
      role: "Moderator",
      gender: "Male",
    },
  });

  const passwordValue = form.watch("password");
  const confirmedPassword = form.watch("confirmPassword");

  useEffect(() => {
    if (passwordValue && confirmedPassword !== undefined) {
      form.trigger("confirmPassword");
    }
  }, [passwordValue, confirmedPassword]);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: registerAdmin,
    onMutate: () =>
      toast.loading("Creating account...", { id: "create-account" }),
    onSuccess: (res: any) => {
      toast.dismiss("create-account");
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["adminData"] });
      form.reset();
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.dismiss("create-account");
      const errs = error?.response?.data?.errors;
      if (Array.isArray(errs)) errs.forEach((e: string) => toast.error(e));
      else
        toast.error(
          error.response?.data?.message || "An unknown error occurred."
        );
    },
  });

  const onSubmit = (data: FormValues) => {
    console.log("SUBMIT TRIGGERED ✅", data);
    const registerAdminData: RegisterAdmin = {
      appUserId: "",
      employeeId: data.employeeId,
      firstname: data.firstname,
      lastname: data.lastname,
      email: data.email,
      username: data.username,
      password: data.password,
      confirmPassword: data.confirmPassword,
      position: data.position,
      role: data.role,
      gender: data.gender,
    };
    mutation.mutate(registerAdminData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {/* ✅ FIX: removed onInteractOutside to allow form submission */}
      <DialogContent className="p-6 pr-0 max-w-4xl rounded bg-background shadow-sm border border-accent sm:p-2">
        <DialogTitle>Add Internal User</DialogTitle>

        <ScrollArea
          className="grid grid-cols gap-3 pr-6 sm:gap-1"
          viewportRef={null}
        >
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              autoComplete="off"
              className="dark:bg-[hsl(20_8%_12%)] border  rounded-lg"
            >
              <div className="flex gap-4">
                {/* Left column */}
                <div className="flex-1 p-4 flex flex-col gap-y-2">
                  <FormField
                    control={form.control}
                    name="employeeId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Employee ID <Label className="text-red-500">*</Label>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter Employee ID" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="firstname"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Firstname <Label className="text-red-500">*</Label>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Juan" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastname"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Lastname <Label className="text-red-500">*</Label>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Dela Cruz" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Email <Label className="text-red-500">*</Label>
                        </FormLabel>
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
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Password <Label className="text-red-500">*</Label>
                        </FormLabel>
                        <div className="relative">
                          <FormControl>
                            <Input
                              type={isPasswordVisible ? "text" : "password"}
                              {...field}
                              placeholder="Enter password"
                              className="pr-10"
                            />
                          </FormControl>
                          <button
                            type="button"
                            onClick={() => setIsPasswordVisible((p) => !p)}
                            className="absolute right-3 top-5 transform -translate-y-1/2 text-muted-foreground"
                          >
                            {isPasswordVisible ? <Eye /> : <EyeOff />}
                          </button>
                        </div>
                        <FormDescription className="text-[10px]">
                          {PasswordRequirements.map((req) => {
                            const isValid = req.test(passwordValue || "");
                            return (
                              <div
                                key={req.key}
                                className={clsx(
                                  "flex items-center gap-1",
                                  !isValid
                                    ? "text-red-500 font-semibold"
                                    : "text-green-600"
                                )}
                              >
                                {isValid ? "✔" : "✖"} {req.display}
                              </div>
                            );
                          })}
                        </FormDescription>
                        {/* <FormMessage /> */}
                      </FormItem>
                    )}
                  />
                </div>

                {/* Right column */}
                <div className="flex-1 flex flex-col gap-y-2 p-4">
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Username <Label className="text-red-500">*</Label>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="juandelacruz12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Gender" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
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
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Role" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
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
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Position" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {isLoading ? (
                                  <div className="px-3 py-2 text-gray-500">
                                    Loading...
                                  </div>
                                ) : isError ? (
                                  <div className="px-3 py-2 text-red-500">
                                    Error loading positions
                                  </div>
                                ) : (
                                  positionData?.map((pos) => (
                                    <SelectItem
                                      key={pos.positionId}
                                      value={pos.positionId}
                                    >
                                      {pos.position}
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
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Confirm Password{" "}
                          <Label className="text-red-500">*</Label>
                        </FormLabel>
                        <div className="relative">
                          <FormControl>
                            <Input
                              type={
                                isConfirmPasswordVisible ? "text" : "password"
                              }
                              {...field}
                              placeholder="Confirm password"
                              className="pr-10"
                            />
                          </FormControl>
                          <button
                            type="button"
                            onClick={() =>
                              setIsConfirmPasswordVisible((p) => !p)
                            }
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

              <DialogFooter>
                <div className="flex justify-end gap-2 -mt-10 pb-2 pr-4">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => {
                      form.reset();
                      onOpenChange(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="default"
                    type="submit"
                    disabled={mutation.isPending}
                  >
                    Save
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
