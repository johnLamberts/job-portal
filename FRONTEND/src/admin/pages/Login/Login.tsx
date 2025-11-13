import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { LoginAdmin } from "@/models/adminModels/login";
import { loginSuccess } from "@/redux/slices/authSlice";
import { loginAdmin } from "@/services/admin/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

type LoginFormValues = z.infer<typeof formSchema>;
interface LoginProps {
  onLogin: (auth: boolean) => void;
}
const formSchema = z.object({
  username: z.string({
    message: "Username is required!",
  }),
  password: z.string({
    message: "Password is required!",
  }),
});

const Login = ({ onLogin }: LoginProps) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      navigate("/admin/dashboard");
    }
  }, [navigate]);
  {
    /* mutation */
  }
  const mutation = useMutation({
    mutationFn: (data: LoginAdmin) => loginAdmin(data),
    onMutate: () => {
      toast.loading("Logging in...", {
        id: "login",
      });
    },
    onSuccess: (response: any) => {
      toast.dismiss("login");
      //console.log("success", response);
      dispatch(
        loginSuccess({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          user: response.user,
          role: response.role,
        })
      );
      navigate("/admin/dashboard");
    },
    onError: (error: any) => {
      // console.log("error", error);
      if (parseInt(error.response.data.code) == 401) {
        toast.error(error.response.data.message);
      } else {
        toast.warning(error.response.data.message);
      }

      toast.dismiss("login");
    },
  });
  {
    /* events */
  }
  const handleTogglePasswordVisibility = () => {
    setIsPasswordVisible((prevState) => !prevState);
  };
  const onSubmit = (data: LoginFormValues) => {
    console.log(data);
    const login: LoginAdmin = {
      username: data.username,
      password: data.password,
    };
    console.log(login);
    mutation.mutate(login);
  };

  {
    /* hooks */
  }
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  return (
    <div className="flex justify-center mt-10">
      <Card className="w-96">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="text-xl">Login</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col mb-3">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter username" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-col mb-3">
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
                            placeholder="Enter password"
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

              <div className="flex justify-center mt-3">
                <CardDescription className="text-blue-400 hover:underline">
                  Forgot Password?
                </CardDescription>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button
                type="submit"
                variant="default"
                disabled={mutation.isPending == true ? true : false}
              >
                {mutation.isPending ? <>Login</> : "Login"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
};

export default Login;
