import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";
import "react-toastify/dist/ReactToastify.css";
import { _subAccountService } from "@/services/client/SubAccount/SubAccountService";
import { IUpdateSubAccountRequest } from "@/models/clientModels/SubAccount/IUpdateSubAccountRequest";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AxiosError } from "axios";
import SubAccountForm, {
  SubAccountFormType,
  SubAccountRegisterFormSchema,
} from "./SubAccountForm";

type Props = {
  open: boolean;
  onOpenChange: (val: boolean) => void;
  subAccountIdToUpdate: number | null | undefined;
};

const UpdateSubAccountDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  subAccountIdToUpdate,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const companyEmail = localStorage.getItem("companyEmail"); // will be replaced by redux state

  const schema = SubAccountRegisterFormSchema("update");
  const form = useForm<SubAccountFormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      id: undefined,
      username: "",
      firstName: "",
      lastName: "",
      middleName: "",
      companyEmail: companyEmail ?? undefined,
      phoneNumber: "",
      role: "",
      password: "",
    },
  });

  const {
    data: subAccountToUpdate,
    isLoading,
    error,
  } = useQuery({
    queryFn: () =>
      _subAccountService.getSubAccountById(subAccountIdToUpdate || 0),
    queryKey: ["subAccountToUpdate", subAccountIdToUpdate],
    enabled: subAccountIdToUpdate != null,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (subAccountToUpdate) {
      form.reset({
        username: subAccountToUpdate.username,
        firstName: subAccountToUpdate.firstName,
        lastName: subAccountToUpdate.lastName,
        middleName: subAccountToUpdate.middleName,
        companyEmail: subAccountToUpdate.companyEmail,
        countryCode: subAccountToUpdate.countryCode,
        phoneNumber: subAccountToUpdate.phoneNumber,
        role: subAccountToUpdate.role,
        password: "",
      });
    }
  }, [subAccountToUpdate]);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: IUpdateSubAccountRequest;
    }) => _subAccountService.updateClientSubAccount({ id, data }),
    onSuccess: async (response) => {
      toast.success(response.message);
      await queryClient.invalidateQueries({
        queryKey: ["subAccounts"],
      });
      await queryClient.refetchQueries({
        queryKey: ["subAccounts"],
      });
      onOpenChange(false);
    },
    onError: (
      error: AxiosError<{
        message: string;
        errors: { field: string; message: string }[];
      }>
    ) => {
      if (error.response?.status == 400) {
        const returnedErrors = error.response.data.errors;
        returnedErrors.forEach(({ field, message }) => {
          // Will not overwrite if there is an existing error in the field
          console.log(field);
          if (
            form.formState.errors[field as keyof SubAccountFormType] == null
          ) {
            form.setError(field as keyof SubAccountFormType, {
              message: message,
            });
          }
        });
      } else if (error.response?.status == 401) {
        toast.error(`${error.response.data.message}`);
      } else {
        toast.error("An unexpected error occured. Please try again later. ");
      }
    },
  });

  const onSubmit = (data: SubAccountFormType) => {
    const id = subAccountIdToUpdate;

    if (id) {
      const updatedSubAccount: IUpdateSubAccountRequest = {
        username: data.username,
        password: "",
        companyEmail: data.companyEmail,
        firstName: data.firstName,
        lastName: data.lastName,
        middleName: data.middleName,
        role: data.role,
        countryCode: data.countryCode,
        phoneNumber: data.phoneNumber,
      };

      mutation.mutate({ id, data: updatedSubAccount });
    }
  };

  const handleCloseDialog = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    e.preventDefault();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Update sub account details</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div>Loading...</div>
        ) : (
          <ScrollArea className="max-h-[calc(100vh-150px)] " viewportRef={null}>
            <SubAccountForm
              form={form}
              action={"update"}
              onSubmit={onSubmit}
              isPending={mutation.isPending}
              onCancel={() => onOpenChange(false)}
            />
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default UpdateSubAccountDialog;
