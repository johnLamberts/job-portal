import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { _adminMembershipPlan } from "@/services/admin/MembershipPlan/MembershipPlanService";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import AlertConfirmAddMembership from "./AlertConfirmAddMembership";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  Form,
} from "@/components/ui/form";
import { toast } from "sonner";
import { addMonths, format, parseISO } from "date-fns";

interface AddSubscriberDialog {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: () => void;
}
const formSchema = z.object({
  targetClient: z.string().min(1, { message: "Target Client is required" }),
  membershipType: z.string().min(1, { message: "Membership Type is required" }),
  discount: z.number().min(0, { message: "Discount is required" }).default(0),
  price: z.number().min(0, { message: "Price is required" }),
  tax: z.number().min(0, { message: "Tax is required" }).default(0),
  startDate: z.string().min(1, { message: "Start Date is required" }),
  endDate: z.string().min(1, { message: "End Date is required" }),
});

const AddSubscriberDialog = ({
  isOpen,
  onOpenChange,
  onRemove,
}: AddSubscriberDialog) => {
  // const [price, setPrice] = useState<number>(0);
  // const [tax, setTax] = useState<number>(0);
  const [isOpenAlertConfirmAddMembership, setIsOpenAlertConfirmAddMembership] =
    useState(false);
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [MembershipPrice, setMembershipPrice] = useState<number>(0);

  const {
    data: clientData,
    isLoading,
    error,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["PackagePriceMasterData"],
    queryFn: () => _adminMembershipPlan.getClients(),
    staleTime: 5000,
  });

  const { data: membershipType, refetch: refetchMembershipType } = useQuery({
    queryKey: ["MembershipType"],
    queryFn: () => _adminMembershipPlan.getMembershipPlan(),
    staleTime: 5000,
  });

  type RegistrationFormValues = z.infer<typeof formSchema>;
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      targetClient: "",
      membershipType: "",
      discount: 0,
      price: 0,
      tax: 0,
      startDate: "",
      endDate: "",
    },
  });

  const handleFormSubmit = () => {
    const result = form.trigger();
    if (!result) return;

    const values = form.getValues();
    setIsSubmitting(true); // manually set loading
    try {
      setIsSubmitting(true);
      onSubmit(values);
    } finally {
      setIsSubmitting(false); // reset on both success and failure
    }
  };

  const onSubmit = (data: RegistrationFormValues) => {
    console.log(
      "=================================== Add Membership ====================="
    );
    console.log(data);
    mutation.mutate(data);
  };

  const mutation = useMutation({
    mutationFn: _adminMembershipPlan.postManualAddMembershipPlan,
    onMutate: () => {
      toast.loading("Applying Membership....", {
        id: "Add-membership",
      });
    },
    onSuccess: (response) => {
      toast.success(response.message);
      setIsOpenAlertConfirmAddMembership(false);
      onRemove();
      onOpenChange(false);
      toast.dismiss("Add-membership");
      form.reset();
    },
    onError: (error: any) => {
      if (error.message) {
        toast.dismiss("Add-membership");
        toast.error(error.message);
        setIsOpenAlertConfirmAddMembership(false);
        onRemove();
        onOpenChange(false);
      } else {
        toast.dismiss("Add-membership");
        setIsOpenAlertConfirmAddMembership(false);
        onRemove();
        onOpenChange(false);
        toast.error(`Error occurred: ${error.response?.data}`);
      }
    },
  });
  const discount = form.watch("discount") || 0;
  const tax = form.watch("tax") || 0;
  useEffect(() => {
    const computedPrice =
      MembershipPrice + (MembershipPrice * tax) / 100 - discount;

    form.setValue("price", computedPrice || 0);
  }, [MembershipPrice, tax, discount, form]);

  const promoStartDate = form.watch("startDate");
  useEffect(() => {
    if (promoStartDate) {
      try {
        const startDate = parseISO(promoStartDate);
        const endDate = addMonths(startDate, 12);
        form.setValue("endDate", format(endDate, "yyyy-MM-dd"), {
          shouldValidate: true,
        });
      } catch (err) {
        console.error("Invalid date/time format", err);
        form.setValue("endDate", "", { shouldValidate: true });
      }
    } else {
      form.setValue("endDate", "", { shouldValidate: true });
    }
  }, [promoStartDate]);

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent dark:bg-[hsl(20_8%_12%)]">
          <DialogTitle className="text-lg font-semibold">
            Premium Membership
          </DialogTitle>
          <Form {...form}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const isValid = await form.trigger();
                if (isValid) {
                  setIsOpenAlertConfirmAddMembership(true);
                }
              }}
              className="space-y-4"
            >
              <div className="flex flex-col">
                <FormField
                  control={form.control}
                  name="targetClient"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>
                        Target Client <span className="text-red-500"> *</span>
                      </FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                            setSelectedClient(value);
                          }}
                          defaultValue={""}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select client" />
                          </SelectTrigger>
                          <SelectContent>
                            {(clientData ?? []).map((client) => (
                              <SelectItem
                                key={client.clientEmail}
                                value={client.clientNameAndEmail}
                                className="cursor-pointer hover:bg-gray-500 hover:text-white"
                              >
                                {client.clientNameAndEmail}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                ></FormField>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col md:col-span-2">
                  <FormField
                    control={form.control}
                    name="membershipType"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>
                          Membership Type{" "}
                          <span className="text-red-500"> *</span>
                        </FormLabel>
                        <FormControl>
                          <Select
                            value={field.value ?? ""}
                            onValueChange={(value) => {
                              field.onChange(value);

                              const selected = membershipType?.find(
                                (t) => t.membershipPlanId.toString() === value
                              );

                              if (selected) {
                                setMembershipPrice(selected.price);
                              }
                            }}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select membership type" />
                            </SelectTrigger>

                            <SelectContent>
                              {(membershipType ?? []).map((type) => (
                                <SelectItem
                                  key={type.membershipPlanId}
                                  value={type.membershipPlanId.toString()}
                                  className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                >
                                  {type.membershipPlanName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  ></FormField>
                </div>
                <div className="flex flex-col md:col-span-1">
                  <div className="flex flex-col md:col-span-1">
                    <Label
                      htmlFor="description"
                      className="text-sm font-medium text-muted-foreground"
                    >
                      Subscription
                    </Label>
                    <Input
                      id="subs"
                      type="text"
                      readOnly={true}
                      value={"YEARLY"}
                      onChange={(e) => {}}
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col md:col-span-1">
                  <FormField
                    control={form.control}
                    name="discount"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>
                          Discount <span className="text-red-500"> *</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            id="discount"
                            type="number"
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value))
                            }
                            defaultValue={0}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  ></FormField>
                </div>
                <div className="flex flex-col md:col-span-1">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>
                          Price <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="cursor-not-allowed opacity-50"
                            id="price"
                            type="number"
                            readOnly
                            value={field.value ?? 0}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value) || 0)
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="flex flex-col md:col-span-1">
                  <FormField
                    control={form.control}
                    name="tax"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>
                          VAT % <span className="text-red-500"> *</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            id="tax"
                            type="number"
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value))
                            }
                            defaultValue={0}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  ></FormField>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>
                          Start Date <span className="text-red-500"> *</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            className="display dark:[color-scheme:dark]"
                            style={{ display: "block" }}
                            onChange={(e) => field.onChange(e.target.value)}
                            defaultValue={""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  ></FormField>
                </div>
                <div className="flex flex-col">
                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>
                          End Date <span className="text-red-500"> *</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="w-full block cursor-not-allowed opacity-50 dark:[color-scheme:dark]"
                            type="date"
                            {...field}
                            readOnly
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  ></FormField>
                </div>
              </div>
              <DialogFooter>
                <Button variant="default" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {isOpenAlertConfirmAddMembership && (
        <AlertConfirmAddMembership
          isOpen={isOpenAlertConfirmAddMembership}
          onOpenChange={setIsOpenAlertConfirmAddMembership}
          onConfirm={(confirmed) => {
            if (confirmed) {
              handleFormSubmit();
            }
          }}
          CompanyName={selectedClient?.split("-")[0]?.trim()}
        />
      )}
    </div>
  );
};

export default AddSubscriberDialog;
