import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { IUpdateCompanyAboutUsRequest } from "@/models/clientModels/IClientProfile";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { zodResolver } from "@hookform/resolvers/zod";
import { DialogDescription } from "@radix-ui/react-dialog";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { Controller, FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { Spinner } from "@/components/ui/spinner";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import DOMPurify from "dompurify";
type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
};

const AboutUsFormSchema = z.object({
  aboutUs: z.string({ message: "Please provide some information." }),
});

type AboutUsFormType = z.infer<typeof AboutUsFormSchema>;

const CompanyAboutContent = ({ isOpen, onOpenChange }: Props) => {
  const form = useForm<AboutUsFormType>({
    resolver: zodResolver(AboutUsFormSchema),
  });

  // Fetch current company's about us content
  const {
    data: aboutUsContent,
    isLoading,
    error,
  } = useQuery({
    queryFn: _clientProfileService.getCompanyAboutUs,
    queryKey: ["companyAboutUs"],
    enabled: isOpen,
  });

  useEffect(() => {
    if (aboutUsContent) {
      form.reset({
        aboutUs: aboutUsContent.companyAbout,
      });
    }
  }, [aboutUsContent]);

  const queryClient = useQueryClient();

  const updateAboutUsMutation = useMutation({
    mutationFn: _clientProfileService.updateCompanyAboutUs,
    onSuccess: (response) => {
      toast.success("Profile Updated");
      onOpenChange(false);
      queryClient.invalidateQueries({
        queryKey: ["companyMainProfile"],
      });
      queryClient.refetchQueries({
        queryKey: ["companyMainProfile"],
      });
    },
  });

  const handleFormSubmission = (data: AboutUsFormType) => {
    const updatedAboutUsContent: IUpdateCompanyAboutUsRequest = {
      companyAboutUsContent: data.aboutUs,
    };

    updateAboutUsMutation.mutate(updatedAboutUsContent);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-lg">Update About Us</DialogTitle>

          <DialogDescription className="text-base text-muted-foreground">
            Share your company's story! Employees appreciate learning more about
            the company’s mission, values, and culture.
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmission)}>
            <div className="flex flex-col gap-y-1 my-3">
              <Controller
                name="aboutUs"
                control={form.control}
                render={({ field }) => (
                  // <Textarea
                  //   placeholder="Tell us about the company here ..."
                  //   value={field.value}
                  //   onChange={field.onChange}
                  //   rows={7}
                  // ></Textarea>

                  <BasicTextEditor
                    placeholder="Tell us about the company here ..."
                    editorVal={DOMPurify.sanitize(field.value)}
                    valSetter={field.onChange}
                  />
                )}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.aboutUs?.message}
              </p>
            </div>

            <DialogFooter>
              <Button
                type="submit"
                disabled={
                  !form.formState.isDirty || updateAboutUsMutation.isPending
                }
              >
                {updateAboutUsMutation.isPending ? "Saving..." : "Save"}{" "}
                <Spinner
                  className="text-white"
                  show={updateAboutUsMutation.isPending}
                />
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};

export default CompanyAboutContent;
