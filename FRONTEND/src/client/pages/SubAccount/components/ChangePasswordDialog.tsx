import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { _subAccountService } from "@/services/client/SubAccount/SubAccountService";
import { IChangeSubAccountPasswordRequest } from "@/models/clientModels/SubAccount/IChangeSubAccountPasswordRequest";

export const passwordRequirements = [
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
    display: "Password must contain at least one number",
    test: (value: string) => /[0-9]/.test(value),
  },
];

type ChangePasswordDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  id: string | null;
};

const ChangePasswordDialog = ({
  isOpen,
  onOpenChange,
  id,
}: ChangePasswordDialogProps) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const passwordSchema = z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" })
    .max(16, { message: "Password must be at most 16 characters long" })
    .regex(/[A-Z]/, {
      message: "Password must contain at least one uppercase letter",
    }) // Matches RequireUppercase = true
    .regex(/[a-z]/, {
      message: "Password must contain at least one lowercase letter",
    })
    .regex(/[@$!%*?&]/, {
      message:
        "Password must contain at least one special character (@, $, !, %, *, ?, &)",
    })
    .regex(/[0-9]/, { message: "Password must contain at least one number" }); // Requires at least one special character
  const confirmPasswordSchema = z.string();

  const formSchema = z
    .object({
      password: passwordSchema,
      confirmPassword: confirmPasswordSchema,
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords does not match",
      path: ["confirmPassword"],
    });
  const handleTogglePasswordVisibility = () => {
    setIsPasswordVisible((prevState) => !prevState);
  };
  const handleToggleConfirmPasswordVisibility = () => {
    setIsConfirmPasswordVisible((prevState) => !prevState);
  };

  type ChangePasswordFormValues = z.infer<typeof formSchema>;
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });
  const passwordValue = form.watch("password") || "";
  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    onMutate: () => {
      toast.loading("changing password...", { id: "change-password" });
    },
    mutationFn: (data: IChangeSubAccountPasswordRequest) =>
      _subAccountService.changeSubAccountPassword(data),
    onSuccess: (success: any) => {
      toast.dismiss("change-password");
      toast.success(success);
      form.reset();
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.dismiss("change-password");
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach((err: string) => {
          toast.error(err);
        });
      } else {
        //console.log(error.response?.data?.message);
        toast.error(error.response?.data?.message);
      }
    },
  });
  const onSubmit = (data: ChangePasswordFormValues, e: any) => {
    const updatePassword: IChangeSubAccountPasswordRequest = {
      username: id || "",

      newpassword: data.password,
      confirmpassword: data.confirmPassword,
    };
    updateMutation.mutate(updatePassword);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className=" p-6 pr-0 rounded bg-background shadow-sm shadow-accent border border-accent"
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogTitle>Change password</DialogTitle>
        {/* Add User Form */}
        <ScrollArea className="grid grid-cols gap-3 pr-6" viewportRef={null}>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-4">
                <div className="flex flex-col space-y-2">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Password <Label className="text-red-500">*</Label>
                        </FormLabel>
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
                        <FormDescription className="text-[10px] mr-1 mt-1 sm:text-[8px]">
                          {passwordRequirements.map((req) => {
                            const isValid = req.test(passwordValue);
                            console.log(isValid, "Validity");
                            return (
                              <div
                                key={req.key}
                                className={clsx(
                                  "flex items-center gap-1",
                                  !isValid
                                    ? "text-red-500 font-semibold text-xs"
                                    : "text-green-600 font-semibold text-xs"
                                )}
                              >
                                {isValid ? "✔" : "✖"} {req.display}
                              </div>
                            );
                          })}
                        </FormDescription>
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
                        <FormLabel>
                          Confirm Password{" "}
                          <Label className="text-red-500">*</Label>
                        </FormLabel>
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
              <DialogFooter>
                <div className="flex items-center justify-between mt-6">
                  {/* Buttons on the right */}
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenChange(false);
                        form.reset();
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="default"
                      type="submit"
                      disabled={updateMutation?.isPending}
                    >
                      {updateMutation.isPending ? (
                        <>
                          Saving...
                          <Spinner
                            size="small"
                            className="ml-2 text-slate-300"
                          />
                        </>
                      ) : (
                        "Save"
                      )}
                    </Button>
                  </div>
                </div>
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
export default ChangePasswordDialog;
