import { Button } from "@/components/ui/button";
import { CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Separator } from "@/components/ui/separator";

import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import useMediaQuery from "@/hooks/use-media-query";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _applicantJobService } from "@/services/applicant/JobService";

import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";

import { displayLoginModal } from "@/redux/slices/loginModalDialogSlice";
import { useEffect, useState } from "react";
import { showApplicantInfoDialog } from "@/redux/slices/applicantInfoDialogSlice";

const allowedFileTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const UploadSchema = z.object({
  customizedResume: z
    .instanceof(File, {
      message: "Please upload a valid file",
    })
    .refine((file) => allowedFileTypes.includes(file.type), {
      message: "Invalid file type. Allowed types: .pdf, .jpeg, .png, .doc",
    })
    .optional(),
});

type UploadSchema = z.infer<typeof UploadSchema>;

type Props = {
  isOpen: boolean;
  jobId: number | null;
  onSuccessfulApplication: () => void;
  onOpenChange: (open: boolean) => void;
};

const ApplyJobDialog = ({
  isOpen,
  jobId,
  onSuccessfulApplication,
  onOpenChange,
}: Props) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const queryClient = useQueryClient();

  // Get current user state whethere is logged in or not
  const userToken = useSelector((state: RootState) => state.auth.accessToken);
  const userRole = useSelector((state: RootState) => state.auth.role);

  // Boolean state for enabling query to check if applicant can apply for jobs
  const [isApplicantInfoQueryEnabled, setIsApplicantInfoQueryEnabled] =
    useState(false);

  // For confirmation modal state - This will be triggered or opened when applicant didn't submit a custom resume
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);

  const { data: result, refetch } = useQuery({
    queryFn: () => _applicantJobService.canApplyForJob(),
    queryKey: ["canApply", jobId],
    enabled: isApplicantInfoQueryEnabled && isOpen,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  const dispatch = useDispatch();

  useEffect(() => {
    if (!isOpen) return;

    // IF the apply job dialog is open and user is logged out
    if (isOpen && userToken == null && userRole !== "Applicant") {
      // Close the apply job dialog
      onOpenChange(false);
      console.log("Went here in the open effect");
      // Open the login dialog modal
      dispatch(displayLoginModal());
    } else {
      // enable state for running the query

      console.log("Went here in the open effect and enable the query");
      setIsApplicantInfoQueryEnabled(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (result != undefined && isOpen) {
      console.log("Went here to process the result");
      if (result.canApplyForJobs == false) {
        // Close the apply job dialog. Open the applicant information registration dialog

        console.log("Went here in the result effect");
        onOpenChange(false);
        dispatch(showApplicantInfoDialog());
      }

      setIsApplicantInfoQueryEnabled(false);
    }
  }, [result, isOpen]);

  const form = useForm<UploadSchema>({
    resolver: zodResolver(UploadSchema),
    defaultValues: {
      customizedResume: undefined,
    },
  });

  const mutation = useMutation({
    mutationFn: _applicantJobService.applyJob,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ["appliedJobs"] });
      await queryClient.invalidateQueries({ queryKey: ["appliedJobsCount"] });
      toast.success("Job application was successful. Best of luck!");
      form.reset();
      // toast({ title: "Applied", description: "Best of luck!" });
      onSuccessfulApplication();
    },
    onError: (error: any) => {
      toast.error(
        `An unexpected error Occurred. ${error.response.data.message}`,
      );
      onSuccessfulApplication();
      // toast({
      //   title: "Error Occured",
      //   description: error.response.data.message,
      // });
    },
  });

  const handleSubmitApplication = (applyJobFormData: UploadSchema) => {
    // Handle api call
    if (jobId) {
      // Create an instance of form data
      const formData = new FormData();
      formData.append("JobId", jobId.toString());
      if (applyJobFormData.customizedResume) {
        formData.append("RawResume", applyJobFormData.customizedResume);
      }

      toast.promise(mutation.mutateAsync(formData), {
        loading: "Job application in progress...",
      });
    }
  };

  const handleSubmission = () => {
    if (form.getValues("customizedResume")) {
      // If uploaded a custom resume. Handle submission
      form.handleSubmit(handleSubmitApplication)();
    } else {
      // Show confirmation modal
      setIsConfirmationModalOpen(true);
    }
  };

  const handleConfirmApplication = () => {
    // If confirmed to proceed without custom resume, call the submission as well
    setIsConfirmationModalOpen(false);
    form.handleSubmit(handleSubmitApplication)();
  };

  return (
    <Dialog
      open={isOpen && result?.canApplyForJobs}
      onOpenChange={onOpenChange}
    >
      <DialogContent
        className={`${
          !isDesktop ? `max-w-sm` : ""
        } max-w-sm md:max-w-lg rounded-lg`}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Apply</DialogTitle>
          <DialogDescription>
            Note: If you do not upload a custom resume, your{" "}
            <span className="font-semibold">auto-generated resume </span> will
            be submitted by default.
          </DialogDescription>
        </DialogHeader>

        <Separator />
        <form onSubmit={form.handleSubmit(handleSubmitApplication)}>
          <div className="grid grid-cols gap-3 my-3">
            {/* <Card className={`${isManualUpload ? 'shadow-md shadow-primary' : '' } hover:shadow-md`} onClick={() => { */}
            <div>
              <div className="">
                <div className="flex flex-col gap-6">
                  {/* <div className="flex flex-col ">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge>1</Badge>
                    <Label className="text-muted-foreground">
                      My Expected Salary{" "}
                      <span className="text-red-600 font-semibold">*</span>
                    </Label>
                  </div>

                  <div className="grid grid-cols-2 mb-3 gap-2">
                    <div>
                      <Label className="text-muted-foreground mb-2">
                        From{" "}
                        <span className="text-red-600 font-semibold">*</span>
                      </Label>
                      <Input type="number" placeholder="Salary Range (from)" />
                    </div>

                    <div>
                      <Label className="text-muted-foreground mb-2">
                        To <span className="text-red-600 font-semibold">*</span>
                      </Label>
                      <Input type="number" placeholder="Salary Range (to)" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2">
                    <div className="flex gap-2">
                      <RadioGroup defaultValue="comfortable" className="flex ">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="default" id="r1" />
                          <Label htmlFor="r1">Monthly</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="comfortable" id="r2" />
                          <Label htmlFor="r2">Annually</Label>
                        </div>
                      </RadioGroup>
                    </div> */}
                  {/* <Select>
                  <SelectTrigger className="">
                    <SelectValue placeholder="Select your current salary" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Salary Range</SelectLabel>
                      <SelectItem value="63">25k - 45k</SelectItem>
                      <SelectItem value="123">50k - 75k</SelectItem>
                      <SelectItem value="34">80k - 100k</SelectItem>
                      <SelectItem value="34">120k+</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select> */}
                  {/* </div> */}
                  {/* <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Select your current salary" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Salary Range</SelectLabel>
                  <SelectItem value="63">25k - 45k</SelectItem>
                  <SelectItem value="123">50k - 75k</SelectItem>
                  <SelectItem value="34">80k - 100k</SelectItem>
                  <SelectItem value="34">120k+</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select> */}
                  {/* </div> */}

                  {/* <Separator className="my-1" />

                <div className="grid grid-cols sm:grid-cols-2 gap-2">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge>2</Badge>
                      <Label className="text-muted-foreground">
                        Availability to Start{" "}
                        <span className="text-red-600 font-semibold">*</span>
                      </Label>
                    </div>
                    <Select>
                      <SelectTrigger className="">
                        <SelectValue placeholder="Select your availability to start" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="immediate">Immediate</SelectItem>
                          <SelectItem value="2-weeks">After 2 weeks</SelectItem>
                          <SelectItem value="1-month">After 1 month</SelectItem>
                          <SelectItem value="2-months">
                            After 2 months
                          </SelectItem>
                          <SelectItem value="3-months">
                            After 3 months
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator className="my-1" /> */}

                  <div className="flex flex-col gap-y-3 justify-center items-start ">
                    {/* <Upload/> */}
                    <div className="flex items-start gap-2">
                      {/* <Badge variant={"secondary"}>1</Badge> */}
                      <div>
                        <Label className="text-muted-foreground">
                          Upload Custom Resume (Optional)
                        </Label>

                        <CardDescription className="text-sm">
                          {/* If you chose not to upload here, your auto-generated
                        resume will be submitted as default */}
                        </CardDescription>
                      </div>
                    </div>

                    <Controller
                      name="customizedResume"
                      control={form.control}
                      render={({ field }) => (
                        <Input
                          onChange={(e) => field.onChange(e.target.files![0])}
                          type="file"
                        />
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* <Card className={`${isAutoGenerated ? 'shadow-md shadow-primary' : '' } hover:shadow-md`} onClick={() => {            
            setIsAutoGenerated(true)
            setIsManualUpload(false)}}>
        <CardContent className="pt-6">
                <div className="flex flex-col gap-2 justify-center items-center text-center">
                    <MonitorUp/>
                    <CardDescription>
                        Auto Generate Resume
                    </CardDescription>
                </div>                
            </CardContent>
        </Card> */}
          </div>

          {/* <div>        
                {isAutoGenerated ? (
                    <div>
                        <CardDescription className="mb-3 text-base font-semibold">Your Auto Generated Resume</CardDescription>

                        <img src={exampleImage} alt="Sample Resume" className="w-28 h-28 object-contain rounded cursor-pointer" onClick={() => {
                            setIsResumePreviewOpen(true);
                        }}/>

                        <ResumePreviewDialog isOpen={isResumePreviewOpen} onOpenChange={setIsResumePreviewOpen}/>
                    </div>
            ) : (null)}

            {isManualUpload ? (
                    <form>
                    <Input type="file"/>
                    </form>
            ) : (null)}

      </div> */}
          <DialogFooter className="mt-5">
            <Button
              type="button"
              onClick={handleSubmission}
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
               <> <Spinner className="text-white-600" show={mutation.isPending} /> Submitting... </>
              ) : (
                "Submit"
              )}
            </Button>
            {/* <Button type="button" onClick={}>
              {mutation.isPending ? (
                <Spinner show={mutation.isPending} />
              ) : (
                "Submit"
              )}
            </Button> */}
          </DialogFooter>
        </form>
        <ApplicantionConfirmationModal
          isOpen={isConfirmationModalOpen}
          onOpenChange={setIsConfirmationModalOpen}
          onConfirm={handleConfirmApplication}
          isPendingMutation={mutation.isPending}
        />
      </DialogContent>
    </Dialog>
  );
};

export default ApplyJobDialog;

type ConfirmationModalProps = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  onConfirm: () => void;
  isPendingMutation: boolean;
};

export const ApplicantionConfirmationModal = ({
  isOpen,
  onOpenChange,
  onConfirm,
  isPendingMutation,
}: ConfirmationModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className=" md:max-w-lg">
        <DialogHeader>
          <DialogTitle>Apply without Resume </DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <DialogDescription>
            💡 Reminder: If you choose not to upload a custom resume, your{" "}
            <span className="font-semibold">auto-generated resume</span> will be
            submitted by default.
          </DialogDescription>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant={"outline"}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isPendingMutation}
          >
            Proceed without resume
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
