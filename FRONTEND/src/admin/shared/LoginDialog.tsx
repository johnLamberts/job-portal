import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { logout } from "@/redux/slices/authSlice";
import { authorizeAccess } from "@/services/admin/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
export type LoginFormValues = z.infer<typeof formSchema>;
interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
}
const formSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const LoginDialog = ({ open, onOpenChange, title }: LoginDialogProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const mutation = useMutation({
    onMutate: () => {
      toast.loading("Logging in...", { id: "login" });
    },
    mutationFn: authorizeAccess,
    onSuccess: (success: any) => {
      if (success?.data?.tempToken) {
        localStorage.setItem("tempToken", success?.data?.tempToken);
      }
      toast.dismiss();
      toast.success(success?.data?.message, { id: "login" });
      onOpenChange(false);
    },
    onError: (error: any) => {
      //toast.warning(error?.response?.data?.message, { id: "login" });
      toast.error(error?.response?.data?.message, { id: "login" });
      localStorage.removeItem("tempToken");
      if (error?.response?.data?.message == "Please re-login") {
        onOpenChange(true);
        dispatch(logout());
        navigate("/admin/login");
      }
    },
  });
  const onSubmit = (data: LoginFormValues) => {
    mutation.mutate(data);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[425px] [&>button]:hidden"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>
                Please login to view and edit.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem className="col-span-4">
                      <FormLabel className="text-right">Username</FormLabel>
                      <FormControl>
                        <Input id="username" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="col-span-4">
                      <FormLabel className="text-right">Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            {...field}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 transform text-gray-500"
                            tabIndex={-1}
                          >
                            {showPassword ? (
                              <EyeIcon className="h-5 w-5" />
                            ) : (
                              <EyeOffIcon className="h-5 w-5" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                onClick={() => {
                  navigate("/admin/dashboard");
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Login</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
export default LoginDialog;
