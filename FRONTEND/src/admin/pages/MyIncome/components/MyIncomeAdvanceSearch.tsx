import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BriefcaseBusiness } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import {
  getDiscountSource,
  getPaymentMethod,
} from "@/services/admin/MyIncome/MyIncome";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const packageOptions = [
  { value: "Package (Basic)", label: "Basic" },
  { value: "Package (Standard)", label: "Standard" },
  { value: "Package (Premium)", label: "Premium" },
];

const singlePurchaseOptions = [
  { value: "Single Purchase (Job Ad)", label: "Job Ads" },
  { value: "Single Purchase (Scout Email)", label: "Scout Email" },
  { value: "Single Purchase (Banner Ad)", label: "Banner Ads" },
  { value: "Single Purchase (Video Ad)", label: "Video Ads" },
];

const nullableDate = z
  .string()
  .nullable()
  .transform((val) => (val === "" ? null : val));

const nullableNumber = z
  .union([z.string(), z.number()])
  .nullable()
  .transform((val) => {
    if (val === "" || val === null) return null;
    return typeof val === "string" ? parseFloat(val) : val;
  });

export const searchSchema = z.object({
  purchaseItem: z.array(z.string()).default([]),
  feature: z.string().default(""),
  validity: z.string().default(""),
  status: z.string().default(""),
  companyName: z.string().default(""),
  transactionDateFrom: nullableDate.default(null),
  transactionDateTo: nullableDate.default(null),
  expirationDateFrom: nullableDate.default(null),
  expirationDateTo: nullableDate.default(null),
  paymentMethod: z.string().default(""),
  amountPaidFrom: nullableNumber.default(null),
  amountPaidTo: nullableNumber.default(null),
  discountSource: z.string().default(""),
  dateFrom: nullableDate.default(null),
  dateTo: nullableDate.default(null),
});

export type IMyIncomeAdvanceSearch = z.infer<typeof searchSchema>;

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilters: (query: IMyIncomeAdvanceSearch) => void;
  currentSearchFieldValues?: IMyIncomeAdvanceSearch;
};

const AdvanceSearchSheet = ({
  isOpen,
  onOpenChange,
  onApplyFilters,
  currentSearchFieldValues,
}: Props) => {
  const form = useForm<IMyIncomeAdvanceSearch>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      purchaseItem: [],
      ...currentSearchFieldValues,
    },
  });

  const { data: paymentMethods } = useQuery({
    queryKey: ["PaymentMethodList"],
    queryFn: () => getPaymentMethod(),
    staleTime: 5000,
  });

  const { data: paymentDiscount } = useQuery({
    queryKey: ["PaymentDiscountList"],
    queryFn: () => getDiscountSource(),
    staleTime: 5000,
  });

  const onSubmit = (data: IMyIncomeAdvanceSearch) => {
    onApplyFilters(data);
    onOpenChange(false);
  };

  const handleReset = () => {
    form.reset({
      purchaseItem: [],
      feature: "",
      validity: "",
      status: "",
      companyName: "",
      transactionDateFrom: null,
      transactionDateTo: null,
      expirationDateFrom: null,
      expirationDateTo: null,
      paymentMethod: "",
      amountPaidFrom: null,
      amountPaidTo: null,
      discountSource: "",
      dateFrom: null,
      dateTo: null,
    });
    onApplyFilters({
      purchaseItem: [],
      feature: "",
      validity: "",
      status: "",
      companyName: "",
      transactionDateFrom: null,
      transactionDateTo: null,
      expirationDateFrom: null,
      expirationDateTo: null,
      paymentMethod: "",
      amountPaidFrom: null,
      amountPaidTo: null,
      discountSource: "",
      dateFrom: null,
      dateTo: null,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[55%] max-h-[90vh] overflow-y-auto px-4 dark:bg-[hsl(20_8%_12%)]">
        <DialogHeader>
          <DialogTitle className=" flex text-2xl font-semibold text-green-700 gap-1 items-center">
            <BriefcaseBusiness /> My Income
          </DialogTitle>
          <DialogDescription>
            <p className="text-sm text-blue-600 italic ml-4 -mt-2">
              Advanced Search
            </p>
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex gap-x-6 mt-2"
          >
            <div className="grid grid-cols-2 gap-2 w-full">
              <div className="grid grid-cols-1 gap-2 ">
                <div className="w-[85%]">
                  {/* Purchase Item */}
                  <FormField
                    control={form.control}
                    name="purchaseItem"
                    render={({ field }) => {
                      const safeValue: string[] = Array.isArray(field.value)
                        ? field.value
                        : [];

                      const toggleItem = (item: string) => {
                        const exists = safeValue.includes(item);
                        field.onChange(
                          exists
                            ? safeValue.filter((v) => v !== item)
                            : [...safeValue, item]
                        );
                      };

                      return (
                        <FormItem className="flex items-center w-auto">
                          <FormLabel className="w-[50%]">
                            Purchase Item
                          </FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className="w-[85%] justify-between overflow-hidden dark:bg-[hsl(20_8%_12%)]"
                              >
                                <span className="block -ml-1 overflow-x-auto whitespace-nowrap font-normal">
                                  {safeValue.length > 0
                                    ? safeValue.join(", ")
                                    : "Select purchase item"}
                                </span>
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[215px] p-2 -mt-3">
                              <div className="space-y-2 ml-2 tracking-[1.5px]">
                                {/* Group: Packages */}
                                <div>
                                  <p className="text-xs font-bold text-muted-foreground mb-2">
                                    Packages
                                  </p>
                                  <div className="flex flex-col gap-2">
                                    {packageOptions.map((opt) => (
                                      <label
                                        key={opt.value}
                                        className="flex items-center space-x-2 cursor-pointer -mt-2 hover:bg-gray-500 hover:text-white rounded-sm"
                                      >
                                        <Checkbox
                                          className="w-3 h-3 ml-3 hover:bg-white"
                                          checked={safeValue.includes(
                                            opt.value
                                          )}
                                          onCheckedChange={() =>
                                            toggleItem(opt.value)
                                          }
                                        />
                                        <span className="text-xs">
                                          {opt.label}
                                        </span>
                                      </label>
                                    ))}
                                  </div>
                                </div>

                                {/* Group: Single Purchase */}
                                <div>
                                  <p className="text-xs font-bold text-muted-foreground mb-2">
                                    Single Purchase
                                  </p>
                                  <div className="flex flex-col gap-2">
                                    {singlePurchaseOptions.map((opt) => (
                                      <label
                                        key={opt.value}
                                        className="flex items-center space-x-2 cursor-pointer -mt-2 hover:bg-gray-500 hover:text-white rounded-sm"
                                      >
                                        <Checkbox
                                          className="w-3 h-3 ml-3 hover:bg-white"
                                          checked={safeValue.includes(
                                            opt.value
                                          )}
                                          onCheckedChange={() =>
                                            toggleItem(opt.value)
                                          }
                                        />
                                        <span className="text-xs">
                                          {opt.label}
                                        </span>
                                      </label>
                                    ))}
                                  </div>
                                  <div className="flex flex-col gap-2 mt-3">
                                    {[
                                      "Limited Offer!",
                                      "Customized Package",
                                      "Membership",
                                      // "Free Trial",
                                    ].map((item) => (
                                      <label
                                        key={item}
                                        className="flex items-center space-x-2 cursor-pointer -mt-2 hover:bg-gray-500 hover:text-white rounded-sm"
                                      >
                                        <Checkbox
                                          className="w-3 h-3 hover:bg-white"
                                          checked={safeValue.includes(item)}
                                          onCheckedChange={() =>
                                            toggleItem(item)
                                          }
                                        />
                                        <span className="text-xs font-bold text-muted-foreground hover:text-white">
                                          {item}
                                        </span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </PopoverContent>
                          </Popover>
                        </FormItem>
                      );
                    }}
                  />
                  {/* Validity */}
                  <FormField
                    control={form.control}
                    name="validity"
                    render={({ field }) => (
                      <FormItem className="flex items-center  w-auto">
                        <FormLabel className="w-[50%]">Validity</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger className="w-[85%]">
                            <SelectValue placeholder="Select validity" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem
                              value="1"
                              className="cursor-pointer hover:bg-gray-500 hover:text-white"
                            >
                              1 month
                            </SelectItem>
                            <SelectItem
                              value="3"
                              className="cursor-pointer hover:bg-gray-500 hover:text-white"
                            >
                              3 month
                            </SelectItem>
                            <SelectItem
                              value="6"
                              className="cursor-pointer hover:bg-gray-500 hover:text-white"
                            >
                              6 month
                            </SelectItem>
                            <SelectItem
                              value="9"
                              className="cursor-pointer hover:bg-gray-500 hover:text-white"
                            >
                              9 month
                            </SelectItem>
                            <SelectItem
                              value="12"
                              className="cursor-pointer hover:bg-gray-500 hover:text-white"
                            >
                              12 month
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  {/* Status */}
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem className="flex items-center  w-auto">
                        <FormLabel className="w-[50%]">Status</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger className="w-[85%]">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem
                              value="Active"
                              className="cursor-pointer hover:bg-gray-500 hover:text-white"
                            >
                              Active
                            </SelectItem>
                            <SelectItem
                              value="Not Yet Active"
                              className="cursor-pointer hover:bg-gray-500 hover:text-white"
                            >
                              Not Yet Active{" "}
                            </SelectItem>
                            <SelectItem
                              value="Expired"
                              className="cursor-pointer hover:bg-gray-500 hover:text-white"
                            >
                              Expired
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  {/* Company Name */}
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem className="flex items-center w-auto">
                        <FormLabel className="w-[50%]">Company Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Input company name"
                            className="w-[85%]"
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  {/* Discount Source */}
                  <FormField
                    control={form.control}
                    name="discountSource"
                    render={({ field }) => (
                      <FormItem className="flex items-center w-auto">
                        <FormLabel className="w-[50%]">
                          Discount Source
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value ?? ""}
                        >
                          <SelectTrigger className="w-[85%]">
                            <SelectValue placeholder="Select discount source" />
                          </SelectTrigger>
                          <SelectContent>
                            {paymentDiscount?.map((discount, index) => (
                              <SelectItem
                                key={index}
                                value={discount}
                                className="cursor-pointer hover:bg-gray-500 hover:text-white"
                              >
                                {discount}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 -ml-10">
                <div className="w-full">
                  {/* Transaction Date */}
                  <div className="flex items-center relative gap-2">
                    <FormLabel className="w-[40%]">Transaction Date</FormLabel>
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <FormField
                        control={form.control}
                        name="transactionDateFrom"
                        render={({ field }) => (
                          <FormItem className="items-center justify-items-end ">
                            <FormLabel className="absolute text-xs font-light -mt-2">
                              From
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                className="w-full block dark:[color-scheme:dark]"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="transactionDateTo"
                        render={({ field }) => (
                          <FormItem className="item-center justify-items-end">
                            <FormLabel className="absolute text-xs font-light -mt-2">
                              To
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                className="w-full block dark:[color-scheme:dark]"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  {/* Expiration Date */}
                  <div className="flex items-center relative gap-2 mt-4">
                    <FormLabel className="w-[40%]">Expiration Date</FormLabel>
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <FormField
                        control={form.control}
                        name="expirationDateFrom"
                        render={({ field }) => (
                          <FormItem className="item-center justify-items-end">
                            <FormLabel className="absolute text-xs font-light -mt-3">
                              From
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                className="w-full block dark:[color-scheme:dark]"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="expirationDateTo"
                        render={({ field }) => (
                          <FormItem className="item-center justify-items-end">
                            <FormLabel className="absolute text-xs font-light -mt-3">
                              To
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                className="w-full block dark:[color-scheme:dark]"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  <div className="flex items-center relative gap-2 mt-2">
                    {/* Payment Method */}
                    <FormLabel className="w-[40%]">Payment Method</FormLabel>
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem className="flex items-center w-full">
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select payment method" />
                            </SelectTrigger>
                            <SelectContent>
                              {paymentMethods?.map((method, index) => (
                                <SelectItem
                                  key={index}
                                  value={method}
                                  className="cursor-pointer hover:bg-gray-500 hover:text-white"
                                >
                                  {method}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex items-center relative gap-2 mt-4">
                    {/* Amount Paid */}
                    <FormLabel className="w-[40%]">Amount Paid</FormLabel>
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <FormField
                        control={form.control}
                        name="amountPaidFrom"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel className="absolute text-xs font-light -mt-3">
                              From
                            </FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="amountPaidTo"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel className="absolute text-xs font-light -mt-3">
                              To
                            </FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  <div className="flex items-center relative gap-2 mt-2">
                    <FormLabel className="w-[40%]"></FormLabel>
                    <DialogFooter className="grid grid-cols-2 gap-2 w-full sm:space-x-0">
                      <Button
                        variant="outline"
                        onClick={handleReset}
                        className="dark:bg-[hsl(20_8%_12%)]"
                      >
                        Clear All Filters
                      </Button>
                      <Button
                        className=""
                        onClick={form.handleSubmit(onSubmit)}
                      >
                        Apply Filters
                      </Button>
                    </DialogFooter>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AdvanceSearchSheet;
