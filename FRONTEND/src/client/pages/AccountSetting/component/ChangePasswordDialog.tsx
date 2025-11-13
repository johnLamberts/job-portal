import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Eye, EyeOff, ServerCrash } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { clientApi } from "@/services/axiosInstance";

const ChangePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Please enter your new password"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must include at least one number")
    .regex(
      /[^A-Za-z0-9]/,
      "Password must include at least one special character"
    ),
});

type ChangePasswordFormValues = z.infer<typeof ChangePasswordSchema>;

type ChangePasswordDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const ChangePasswordDialog = ({
  isOpen,
  onOpenChange,
}: ChangePasswordDialogProps) => {
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      oldPassword: undefined,
      newPassword: undefined,
    },
  });

  useEffect(() => {
    form.reset();
  }, [isOpen]);

  const onChangePasswordSubmit = (formData: ChangePasswordFormValues) => {
    console.log(formData);
    mutation.mutate(formData);
  };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["clientEmail"],
    queryFn: _clientProfileService.getUserEmail,
    enabled: isOpen,
  });

  const mutation = useMutation({
    mutationFn: _clientProfileService.updatePassword,
    onSuccess: async (response) => {
      toast.success(response.message);
      form.reset();
      onOpenChange(false);
    },
    onError: (error: any) => {
      console.log(error.response);
      form.setError("oldPassword", {
        message: error.response.data.message,
      });
      form.setError("newPassword", {
        message: error.response.data.message,
      });
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-lg max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Change Password
          </DialogTitle>
          {/* <DialogDescription>
            Update your strong password here. Click save when you're done.
          </DialogDescription> */}
        </DialogHeader>

        {isLoading && (
          <div className="h-[130px] flex flex-col items-center justify-center">
            <Spinner show={isLoading} size={"medium"} />
          </div>
        )}

        {isError && (
          <div className="h-[130px] flex flex-col items-center justify-center space-y-2">
            <ServerCrash className="text-destructive w-10 h-10" />
            <h3>An error occurred. Please try again later.</h3>
          </div>
        )}

        {data && (
          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onChangePasswordSubmit)}>
              <div className="flex flex-col gap-y-5 my-5">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-left">
                    Email
                  </Label>
                  <Input
                    id="email"
                    readOnly
                    defaultValue={data?.email}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="username" className="text-left">
                    Old Password
                  </Label>
                  <Controller
                    name="oldPassword"
                    control={form.control}
                    render={({ field }) => {
                      const [showPassword, setShowPassword] = useState(false);
                      return (
                        <div className="relative col-span-3 ">
                          <Input
                            type={showPassword ? "text" : "password"}
                            {...field}
                          />
                          <p className="text-[0.8rem] font-medium text-destructive">
                            {form.formState.errors.oldPassword?.message}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setShowPassword((prev) => !prev);
                            }}
                            className="absolute inset-y-0 right-2 flex items-center text-gray-500"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? (
                              <Eye size={20} />
                            ) : (
                              <EyeOff size={20} />
                            )}
                          </button>
                        </div>
                      );
                    }}
                  />
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="username" className="text-left">
                    New Password
                  </Label>
                  <Controller
                    name="newPassword"
                    control={form.control}
                    render={({ field }) => {
                      const [showPassword, setShowPassword] = useState(false);
                      return (
                        <div className="relative col-span-3">
                          <Input
                            type={showPassword ? "text" : "password"}
                            {...field}
                            className="col-span-3"
                          />
                          <p className="text-[0.8rem] font-medium text-destructive">
                            {form.formState.errors.newPassword?.message}
                          </p>
                                <button
                            type="button"
                            onClick={() => {
                              setShowPassword((prev) => !prev);
                            }}
                            className="absolute inset-y-0 right-2 flex items-center text-gray-500"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? (
                              <Eye size={20} />
                            ) : (
                              <EyeOff size={20} />
                            )}
                          </button>
                        </div>
                      );
                    }}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={mutation.isPending}>
                  Save changes{" "}
                  <Spinner className="text-white" show={mutation.isPending} />
                </Button>
              </DialogFooter>
            </form>
          </FormProvider>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ChangePasswordDialog;
