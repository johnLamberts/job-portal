import { ComboBoxPhoneCode } from "@/applicants/shared/ComboBox/ComboBoxPhoneCode";
import { Button } from "@/components/ui/button";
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
import { Spinner } from "@/components/ui/spinner";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { passwordRequirements } from "./ChangePasswordDialog";
import clsx from "clsx";

export const SubAccountRegisterFormSchema = (action: "create" | "update") =>
  z.object({
    id: z.number().optional(),
    username: z.string().nonempty("Please enter username"),
    firstName: z.string().nonempty("Please enter First Name"),
    lastName: z.string().nonempty("Please enter Last Name"),
    middleName: z.string().optional(),
    companyEmail: z.string().email("Please enter a valid email"),
    countryCode: z.string({ message: "Please select country code" }),
    phoneNumber: z.string().nonempty("Please enter a phone number"),
    role: z.string().nonempty("Please enter role"),
    password:
      action == "update"
        ? z.string().optional()
        : z
            .string()
            .min(8, "Password must be at least 8 characters long")
            .max(16, "Password must not exceed 16 characters")
            .regex(
              /[A-Z]/,
              "Password must include at least one uppercase letter"
            )
            .regex(
              /[a-z]/,
              "Password must include at least one lowercase letter"
            )
            .regex(/[0-9]/, "Password must include at least one number")
            .regex(
              /[^A-Za-z0-9]/,
              "Password must include at least one special character"
            ),
  });

export type SubAccountFormType = z.infer<
  ReturnType<typeof SubAccountRegisterFormSchema>
>;
type Props = {
  action: "create" | "update";
  form: UseFormReturn<SubAccountFormType>;
  onSubmit: (FormData: SubAccountFormType) => void;
  isPending: boolean;
  onCancel: () => void;
  errors: string[] | null;
  setErrors: React.Dispatch<React.SetStateAction<string[] | null>>;
};

const SubAccountForm = ({
  action,
  form,
  onSubmit,
  isPending,
  onCancel,
  errors,
  setErrors,
}: Props) => {
  const [showPassword, setShowPassword] = useState(false);
  const passwordValue = form.watch("password") || "";
  useEffect(() => {
    console.error(form.formState.errors);
  }, [form.formState.errors]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-y-3 pr-0"
      >
        <div className="grid gap-1">
          <FormField
            name="username"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Username <span className="text-red-600 font-semibold">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter your username"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      setErrors(
                        (prev) =>
                          prev?.filter(
                            (msg) => !msg.toLowerCase().includes("username")
                          ) ?? []
                      );
                    }}
                  />
                </FormControl>
                <FormMessage>
                  {/* show backend validation messages */}
                  {Array.isArray(errors) && errors.length > 0 && (
                    <div className="text-red-600 font-semibold">
                      {errors.map((err, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-1 text-xs"
                        >
                          {err}
                        </div>
                      ))}
                    </div>
                  )}
                  {/* show frontend zod/react-hook-form validation */}
                  {form.formState.errors.username?.message}
                </FormMessage>
              </FormItem>
            )}
          />
        </div>
        {action === "create" && (
          <div className="grid gap-1">
            <FormField
              name="password"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Password{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        {...field}
                        className="pr-10" // Padding to prevent overlap with the icon
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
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
                  </FormControl>
                  <FormDescription>
                    {passwordRequirements.map((req) => {
                      const isValid = req.test(passwordValue ?? "");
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
                  {/* <FormMessage>
                    {form.formState.errors.password?.message}
                  </FormMessage> */}
                </FormItem>
              )}
            />
          </div>
        )}

        <div className="grid gap-1">
          <FormField
            name="firstName"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  First Name{" "}
                  <span className="text-red-600 font-semibold">*</span>{" "}
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter your first name" {...field} />
                </FormControl>
                <FormMessage>
                  {form.formState.errors.firstName?.message}
                </FormMessage>
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-1">
          <FormField
            name="lastName"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Last Name{" "}
                  <span className="text-red-600 font-semibold">*</span>{" "}
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter your last name" {...field} />
                </FormControl>
                <FormMessage>
                  {form.formState.errors.lastName?.message}
                </FormMessage>
              </FormItem>
            )}
          />
        </div>
        <div className="grid gap-1">
          <FormField
            name="middleName"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Middle Name </FormLabel>
                <FormControl>
                  <Input placeholder="Enter your middle name" {...field} />
                </FormControl>
                {/* <FormMessage>
                  {form.formState.errors.middleName?.message}
                </FormMessage> */}
              </FormItem>
            )}
          />
        </div>
        <div className="grid gap-1">
          <FormField
            name="companyEmail"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Company Email{" "}
                  <span className="text-red-600 font-semibold">*</span>{" "}
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter your company email" {...field} />
                </FormControl>
                <FormMessage>
                  {form.formState.errors.companyEmail?.message}
                </FormMessage>
              </FormItem>
            )}
          />
        </div>
        <div className="grid gap-1">
          <FormField
            name="role"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Position Title{" "}
                  <span className="text-red-600 font-semibold">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter your role" {...field} />
                </FormControl>
                <FormMessage>{form.formState.errors.role?.message}</FormMessage>
              </FormItem>
            )}
          />
        </div>
        <FormLabel>
          Phone Number <span className="text-red-600 font-semibold">*</span>{" "}
        </FormLabel>
        <div>
          <div className="grid gap-1">
            <div className="grid grid-cols-phone-field-grid gap-3 items-start">
              <FormField
                name="countryCode"
                control={form.control}
                render={({ field }) => (
                  <div>
                    <ComboBoxPhoneCode
                      value={field.value}
                      onSelectCode={(v) => field.onChange(v)}
                    />
                    <FormMessage className="mt-2">
                      {form.formState.errors.countryCode?.message}
                    </FormMessage>
                  </div>
                )}
              />
              <div>
                <FormField
                  name="phoneNumber"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      placeholder="Phone No."
                      {...field}
                      onKeyDown={(e) => {
                        const input = e.currentTarget;
                        if (
                          input.value.length >= 15 &&
                          ![
                            "Backspace",
                            "Delete",
                            "ArrowLeft",
                            "ArrowRight",
                          ].includes(e.key)
                        ) {
                          e.preventDefault();
                        }
                      }}
                      onInput={(e) => {
                        const input = e.target as HTMLInputElement;
                        input.value = input.value.replace(/[^\d]/g, "");
                      }}
                    />
                  )}
                />
                <FormMessage className="mt-2">
                  {form.formState.errors.phoneNumber?.message}
                </FormMessage>
              </div>
            </div>
          </div>
          <FormMessage />
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <Button
            variant={"outline"}
            type="button"
            onClick={(e) => {
              onCancel();
            }}
          >
            Close
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save"}{" "}
            <Spinner className="text-white" show={isPending} />
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default SubAccountForm;
