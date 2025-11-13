import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FormField, FormItem } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { UpdateMyStrongPointRequest } from "@/models/applicantModels/applicantProfile";
import {
  getMyStrongPoint,
  updateMyStrongPoint,
} from "@/services/applicant/applicantProfileService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { AxiosError } from "axios";
import { Spinner } from "@/components/ui/spinner";

type Props = {
  onCancelProfileUpdate: () => void;
  onCloseModal: () => void;
};

const MyStrongPointDialog = ({
  onCancelProfileUpdate,
  onCloseModal,
}: Props) => {
  const form = useForm<UpdateMyStrongPointRequest>({
    defaultValues: {
      description: "",
    },
  });

  const queryClient = useQueryClient();

  const { data: myStrongPoint } = useQuery({
    queryFn: getMyStrongPoint,
    queryKey: ["applicant-my-strong-point"],
    staleTime: 1000 * 60 * 5,
  });

  // Populate the form when data is fetched
  useEffect(() => {
    if (myStrongPoint?.description) {
      form.reset({ description: myStrongPoint.description });
    }
  }, [myStrongPoint]);

  const mutation = useMutation({
    mutationFn: updateMyStrongPoint,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["applicant-my-strong-point"],
      });
      toast.success(response.message);
      onCloseModal();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const onSave = (data: UpdateMyStrongPointRequest) => {
    console.log(data);
    mutation.mutate(data);
  };

  return (
    <div className="mt-3 pr-6">
      <DialogTitle className="text-center flex justify-center items-center text-2xl font-bold mb-2">
        My Strong Point
      </DialogTitle>
      <div className="md:w-[80%] w-[100%] mx-auto">
        <DialogDescription className="md:text-center text-muted-foreground text-sm">
          "Tell us about yourself! Highlight your skills, experiences, and what
          makes you stand out. Employers love getting to know the person behind
          the resume."
        </DialogDescription>
      </div>

      <div className="mt-7">
        <form onSubmit={form.handleSubmit(onSave)} className="">
          <FormField
            name="description"
            control={form.control}
            render={({ field }) => {
              return (
                <FormItem>
                  <div className="flex flex-col">
                    {/* <Label className="text-muted-foreground mb-2">About Me</Label> */}
                    <Textarea
                      {...field}
                      placeholder="Tell us about yourself here ..."
                      rows={12}
                    />
                  </div>
                </FormItem>
              );
            }}
          />

          <div className="flex justify-end items-center gap-2 mt-8">
            {/* This will be changed in to cancel */}
            <Button
              variant="outline"
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onCancelProfileUpdate();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending || !form.formState.isDirty}
            >
              {mutation.isPending ? "Saving..." : "Save"}
              <Spinner show={mutation.isPending} />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MyStrongPointDialog;
