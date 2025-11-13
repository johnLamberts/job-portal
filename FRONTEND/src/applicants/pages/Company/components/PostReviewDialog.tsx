import CompanyReviewStarRating from "@/applicants/shared/CompanyReviewStarRating/CompanyReviewStarRating";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ICreatePostReviewRequest } from "@/models/applicantModels/ICompanyReview";
import { _companyReviewService } from "@/services/applicant/CompanyReviewService";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

const CompanyReviewFormSchema = z.object({
  rating: z.preprocess(
    (val) => {
      const parsed = parseFloat(val as string);
      return isNaN(parsed) ? undefined : parsed;
    },
    z
      .number({ message: "Please select the rating" })
      .min(1, "Please enter a valid rating")
      .max(5, "Please enter a valid rating"),
  ),
  messageReview: z
    .string({ message: "Please enter your review for this company" })
    .min(1, "Please enter your review for this company")
    .max(255, "Review cannot exceed more than 255 characters!"),
});

type ReviewFormValues = z.infer<typeof CompanyReviewFormSchema>;

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  companyName: string;
  companyId: string;
};

const PostReviewDialog = ({
  isOpen,
  onOpenChange,
  companyName,
  companyId,
}: Props) => {
  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(CompanyReviewFormSchema),
    defaultValues: {
      rating: undefined,
      messageReview: undefined,
    },
  });

  // Ensure form state are set to default values upon render
  useEffect(() => {
    form.reset({ rating: undefined });
    form.reset({ messageReview: undefined });
  }, [companyId]);

  // State for posting the review
  const [isPostRequestLoading, setIsPostRequestLoading] = useState(false);

  const queryClient = useQueryClient();
  // Call the api service
  const mutation = useMutation({
    mutationFn: _companyReviewService.postCompanyReview,
    onSuccess: async (responseData) => {
      console.log(responseData);
      setIsPostRequestLoading(true);
      // Refetch company reviews
      await queryClient.invalidateQueries({
        queryKey: ["companyReviews"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["canPostReview"],
      });
      setIsPostRequestLoading(false);
      onOpenChange(false); // Close the modal after successful post of review
    },
    onError: (error) => {
      form.setError("rating", { message: error.message });
      form.setError("messageReview", { message: error.message });
    },
  });

  // handler for posting the review
  const handleSubmitReview = (formData: ReviewFormValues) => {
    if (companyId) {
      const newReview: ICreatePostReviewRequest = {
        companyId: companyId,
        rating: formData.rating,
        message: formData.messageReview,
      };

      mutation.mutate(newReview);
    }
  };

  const starArray = [1, 2, 3, 4, 5];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Post a Review</DialogTitle>
          <DialogDescription>
            Add your review for <span className="font-bold">{companyName}</span>
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleSubmitReview)}>
            <div className="flex flex-col gap-y-6">
              <Controller
                name="rating"
                control={form.control}
                render={({ field }) => {
                  return (
                    <div className="flex flex-col gap-y-1">
                      <div className="flex items-center gap-x-2">
                        <Label htmlFor="name" className="text-muted-foreground">
                          Rating:{" "}
                          <span className="text-red-600 font-semibold">*</span>
                        </Label>
                        <div className="flex gap-2 p-2">
                          {starArray.map((number, index) => (
                            <div
                              className={cn(
                                "hover:cursor-pointer",
                                field.value && number <= field.value
                                  ? "text-yellow-600"
                                  : "",
                              )}
                              onClick={() => {
                                if (field.value === number) {
                                  field.onChange(undefined);
                                } else {
                                  field.onChange(number);
                                }
                              }}
                              key={index}
                            >
                              ★
                            </div>
                          ))}
                        </div>
                        {/* <Select */}
                        {/*   onValueChange={field.onChange} */}
                        {/*   defaultValue={field.value?.toString()} */}
                        {/* > */}
                        {/*   <SelectTrigger className="w-[180px]"> */}
                        {/*     <SelectValue placeholder="Select Rating" /> */}
                        {/*   </SelectTrigger> */}
                        {/*   <SelectContent> */}
                        {/*     <SelectGroup> */}
                        {/*        */}
                        {/*       <SelectItem value="5"> */}
                        {/*         {displayStarCount(5)} */}
                        {/*       </SelectItem> */}
                        {/*       <SelectItem value="4"> */}
                        {/*         {displayStarCount(4)} */}
                        {/*       </SelectItem> */}
                        {/*       <SelectItem value="3"> */}
                        {/*         {displayStarCount(3)} */}
                        {/*       </SelectItem> */}
                        {/*       <SelectItem value="2"> */}
                        {/*         {displayStarCount(2)} */}
                        {/*       </SelectItem> */}
                        {/*       <SelectItem value="1"> */}
                        {/*         {displayStarCount(1)} */}
                        {/*       </SelectItem> */}
                        {/*     </SelectGroup> */}
                        {/*   </SelectContent> */}
                        {/* </Select> */}
                      </div>
                      <p className="text-sm text-destructive">
                        {form.formState.errors.rating?.message}
                      </p>
                    </div>
                  );
                }}
              />

              <Controller
                name="messageReview"
                control={form.control}
                render={({ field }) => {
                  return (
                    <div className="flex flex-col gap-y-2">
                      <Label
                        htmlFor="username"
                        className="text-muted-foreground"
                      >
                        Your Review{" "}
                        <span className="text-red-600 font-semibold">*</span>
                      </Label>
                      <Textarea
                        rows={12}
                        onChange={field.onChange}
                        value={field.value}
                      ></Textarea>

                      <p className="text-sm text-destructive">
                        {form.formState.errors.messageReview?.message}
                      </p>
                    </div>
                  );
                }}
              />
            </div>
            <DialogFooter>
              <Button
                className="bg-primary-gradient"
                type="submit"
                disabled={mutation.isPending}
              >
                Post Review
                <Spinner className="ml-2" show={isPostRequestLoading} />
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};

export default PostReviewDialog;
