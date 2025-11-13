import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";
import "react-toastify/dist/ReactToastify.css";
import { _subAccountService } from "@/services/client/SubAccount/SubAccountService";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AxiosError } from "axios";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import SubAccountForm, {
  SubAccountFormType,
  SubAccountRegisterFormSchema,
} from "./SubAccountForm";

type Props = {
  open: boolean;
  onOpenChange: (val: boolean) => void;
};

// const SubAccountRegisterFormSchema = z.object({
//   appUserId: z.string(),
//   username: z.string().nonempty("Please enter username"),
//   firstName: z.string().nonempty("Please enter First Name"),
//   lastName: z.string().nonempty("Please enter Last Name"),
//   middleName: z.string().nonempty("Please enter Middle Name"),
//   companyEmail: z.string().email("Please enter a valid email"),
//   countryCode: z.string({ message: "Please select country code" }),
//   phoneNumber: z.string().nonempty("Please enter a phone number"),
//   role: z.string().nonempty("Please enter role"),
//   password: z
//     .string()
//     .min(6, "Password must be at least 6 characters long")
//     .regex(/[A-Z]/, "Password must include at least one uppercase letter")
//     .regex(/[a-z]/, "Password must contain at least one lowercase letter")
//     .regex(/[0-9]/, "Password must include at least one number"),
// });

// type RegistrationFormValues = z.infer<typeof SubAccountRegisterFormSchema>;

const CreateSubAccountDialog: React.FC<Props> = ({ open, onOpenChange }) => {
  const [errors, setErrors] = useState<string[] | null>(null);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    onMutate: () => {
      toast.loading("creating sub account...", { id: "create-sub-account" });
    },
    mutationFn: _subAccountService.registerClientSubAccount,
    onSuccess: async (response) => {
      toast.dismiss("create-sub-account");
      toast.success(response.message);
      await queryClient.invalidateQueries({
        queryKey: ["subAccounts"],
      });
      await queryClient.refetchQueries({
        queryKey: ["subAccounts"],
      });
      onOpenChange(false);
      form.reset();
      console.log("Success!");
    },
    onError: (
      error: AxiosError<{
        code: number;
        message: string | null;
        status: string;
        errors?: any;
        messages?: string[];
      }>
    ) => {
      toast.dismiss("create-sub-account");
      const status = error.response?.status;
      const data = error.response?.data;

      // Handle 400 Bad Request
      if (status === 400) {
        // Show toast message if available
        if (data?.message) {
          toast.error(data.message);
        } else {
          toast.error("Validation failed. Please review your inputs.");
        }

        // Extract and display messages array
        if (Array.isArray(data?.messages) && data.messages.length > 0) {
          console.log("Validation messages:", data.messages);
          setErrors(data.messages);
        } else {
          setErrors([]);
        }

        return;
      }

      // Handle Unauthorized
      if (status === 401) {
        toast.error(data?.message || "Unauthorized access.");
        return;
      }

      // Default error
      toast.error(
        data?.message || "An unexpected error occurred. Please try again later."
      );
    },
  });

  const companyEmail = useSelector(
    (state: RootState) => state.auth.user?.email
  ); // will be replaced by redux state

  const [showPassword, setShowPassword] = useState(false);

  const schema = SubAccountRegisterFormSchema("create");
  const form = useForm<SubAccountFormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: "",
      firstName: "",
      lastName: "",
      middleName: "",
      companyEmail: companyEmail?.trim(),
      phoneNumber: "",
      countryCode: "",
      role: "",
      password: "",
    },
  });

  const onSubmit = (data: SubAccountFormType) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl pr-0"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Add sub account details</DialogTitle>
        </DialogHeader>

        <ScrollArea
          className="max-h-[calc(100vh-150px)] pr-6"
          viewportRef={null}
        >
          <SubAccountForm
            form={form}
            action={"create"}
            onSubmit={onSubmit}
            isPending={mutation.isPending}
            onCancel={() => onOpenChange(false)}
            errors={errors}
            setErrors={setErrors}
          />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default CreateSubAccountDialog;
