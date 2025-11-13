import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import ComboBoxCountryCity from "@/applicants/shared/ComboBox/ComboBoxCountryCity";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// import { IMainAccountProfileResponse } from "@/models/clientModels/IClientProfile";
import { RootState } from "@/redux/store";
import { createAdvertiseRequest } from "@/services/applicant/AdvertiseRequestService";
import { ClientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormLabel } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { ChevronDownIcon, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

const clientKey = import.meta.env.VITE_RECAPTCHA_CLIENT_KEY;

interface Currency {
  id: number;
  name: string;
  symbol: string;
  isoCode: string;
}

interface GetAQuoteFormDialogClientProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  modal: boolean;
}

const checkBoxItems: Array<string> = [
  "Job Ads",
  "Talent Scout",
  "Digital Banners",
  "Video Commercial",
];

const mockCurrencies: Currency[] = [
  {
    id: 1,
    name: "US Dollar",
    symbol: "$",
    isoCode: "USD",
  },
  {
    id: 2,
    name: "Euro",
    symbol: "€",
    isoCode: "EUR",
  },
  {
    id: 3,
    name: "Japanese Yen",
    symbol: "¥",
    isoCode: "JPY",
  },
  {
    id: 4,
    name: "Philippine Peso",
    symbol: "₱",
    isoCode: "PHP",
  },
  {
    id: 5,
    name: "British Pound",
    symbol: "£",
    isoCode: "GBP",
  },
  {
    id: 6,
    name: "Indian Rupee",
    symbol: "₹",
    isoCode: "INR",
  },
  {
    id: 7,
    name: "Canadian Dollar",
    symbol: "$",
    isoCode: "CAD",
  },
  {
    id: 8,
    name: "Australian Dollar",
    symbol: "$",
    isoCode: "AUD",
  },
  {
    id: 9,
    name: "Chinese Yuan",
    symbol: "¥",
    isoCode: "CNY",
  },
  {
    id: 10,
    name: "South Korean Won",
    symbol: "₩",
    isoCode: "KRW",
  },
  {
    id: 11,
    name: "Swiss Franc",
    symbol: "CHF",
    isoCode: "CHF",
  },
  {
    id: 12,
    name: "New Zealand Dollar",
    symbol: "$",
    isoCode: "NZD",
  },
  {
    id: 13,
    name: "Singapore Dollar",
    symbol: "$",
    isoCode: "SGD",
  },
  {
    id: 14,
    name: "Thai Baht",
    symbol: "฿",
    isoCode: "THB",
  },
  {
    id: 15,
    name: "Hong Kong Dollar",
    symbol: "$",
    isoCode: "HKD",
  },
  {
    id: 16,
    name: "Malaysian Ringgit",
    symbol: "RM",
    isoCode: "MYR",
  },
  {
    id: 17,
    name: "Indonesian Rupiah",
    symbol: "Rp",
    isoCode: "IDR",
  },
  {
    id: 18,
    name: "Vietnamese Dong",
    symbol: "₫",
    isoCode: "VND",
  },
  {
    id: 19,
    name: "Brazilian Real",
    symbol: "R$",
    isoCode: "BRL",
  },
  {
    id: 20,
    name: "Mexican Peso",
    symbol: "$",
    isoCode: "MXN",
  },
];
const schema = z.object({
  companyName: z.string().min(1, { message: "Required" }),
  industry: z.string().min(1, { message: "Required" }),
  location: z.object({
    country: z.string(),
    city: z.string(),
  }),
  contactPersonName: z.string().min(1, { message: "Required" }),
  contactNumber: z.string().min(1, { message: "Required" }),
  emailAddress: z.string().email().min(1, { message: "Required" }),
  planType: z
    .union([
      z.literal("Standard", {
        message: "Please select your plan",
      }),
      z.literal("Customized", {
        message: "Please select your plan",
      }),
    ])
    .optional(),
  adFeatures: z
    .array(
      z.object({
        feature: z.string(),
        featureDuration: z.string({
          required_error: "Please select feature duration",
        }),
      })
    )
    .optional(),
  dateRequired: z.string().datetime().optional(),
  budgetRange: z
    .object({
      currencyId: z
        .string({ message: "Please input your currency" })
        .optional(),
      budgetFrom: z.preprocess(
        (val) => {
          const parsed = parseInt(val as string);
          return isNaN(parsed) ? undefined : parsed;
        },
        z
          .number({
            message: "Please input your budget range",
          })
          .optional()
      ),
      budgetTo: z.preprocess(
        (val) => {
          const parsed = parseInt(val as string);
          return isNaN(parsed) ? undefined : parsed;
        },
        z
          .number({
            message: "Please input your budget range",
          })
          .optional()
      ),
    })
    .optional(),
  additionalRequest: z.string().optional(),
  reCaptchaToken: z.string(),
});

type GetAQuoteRequest = z.infer<typeof schema>;

const GetAQuoteFormDialogClient = ({
  isOpen,
  onOpenChange,
  onClose,
  modal,
}: GetAQuoteFormDialogClientProps) => {
  const loginToken = useSelector((state: RootState) => state.auth.accessToken);
  const isAuthenticated = loginToken ? true : false;
  const nClientProfile = new ClientProfileService();
  const clientRecord = useQuery({
    queryKey: ["clientID"],
    queryFn: () => nClientProfile.getMainProfile(),
    enabled: isAuthenticated,
  });
  //   console.log("galing mo naman", company.data);
  //   console.log("nakalogin ba ako?", isAuthenticated);
  const [openPopover, setOpenPopover] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const reCaptchaRef = useRef(null);
  const form = useForm<GetAQuoteRequest>({
    resolver: zodResolver(schema),
    defaultValues: {
      companyName: undefined,
      industry: undefined,
      location: undefined,
      contactNumber: undefined,
      contactPersonName: undefined,
      emailAddress: undefined,
      additionalRequest: undefined,
      budgetRange: undefined,
      planType: undefined,
      dateRequired: undefined,
      adFeatures: [],
      reCaptchaToken: undefined,
    },
  });

  const createAdvertiseRequestMutation = useMutation({
    onMutate: () => {
      toast.loading("creating request...", { id: "request" });
    },
    mutationFn: createAdvertiseRequest,
    mutationKey: ["create-advertise-request"],
    onSuccess: () => {
      toast.dismiss("request");
      setOpenDialog(false);
      onOpenChange(false);

      toast.success("Successfully created your quote request!");

      form.reset();
      console.log("success");
      setTimeout(() => {
        window.location.href = "/client/dashboard";
      }, 1500);
    },
    onError: (error: AxiosError) => {
      alert("aaaaa");
      toast.dismiss("request");
      toast.success(error.message);
      setOpenDialog(false);
      form.reset();
      console.log("error");
    },
  });

  const handleOnSubmit = (data: GetAQuoteRequest) => {
    console.log("aaaaaa", data);
    createAdvertiseRequestMutation.mutate({
      ...data,
      location: `${data.location.country} ${
        data.location.city != "" ? ", " + data.location.city : ""
      }`,
      advertiseRequestFeatures: data.adFeatures.map((ad) => ({
        featureName: ad.feature,
        featureDuration: ad.featureDuration,
      })),
    });
  };
  const navigate = useNavigate();
  console.log("clientrecord.data", clientRecord.data);
  useEffect(() => {
    if (clientRecord.data) {
      form.reset({
        ...form.getValues(),
        companyName: clientRecord.data.companyName ?? "",
        industry: clientRecord.data.industry ?? "",
        contactNumber: clientRecord.data.phoneNumber ?? "",
        emailAddress: clientRecord.data.companyEmail ?? "",
        location: {
          country: clientRecord.data.country ?? "",
          city: clientRecord.data.city ?? "",
        },
        contactPersonName: clientRecord.data.personInCharge ?? "",
      });
    }
  }, [clientRecord.data]);
  return (
    // <Dialog
    // open={openDialog}
    // onOpenChange={(val) => {
    // if (val) {
    // document.body.classList.add("!pointer-events-auto");
    // } else {
    // document.body.classList.remove("!pointer-events-auto");
    // if (reCaptchaRef.current) {
    // reCaptchaRef.current.reset();
    // }
    // }
    // setOpenDialog(val);
    // }}
    // >
    <Dialog
      open={isOpen}
      onOpenChange={() => {
        setTimeout(() => (document.body.style.pointerEvents = ""), 100);
      }}
      modal={modal}
    >
      <DialogContent
        // onCloseAutoFocus={(e) => e.preventDefault()}
        // onPointerDownOutside={(e) => e.preventDefault()}
        className="max-w-[1000px] max-h-[900px] pointer-events-auto z-[9999] [&>button:first-of-type]:hidden"
        // onClick={(e) => {
        //   // e.preventDefault();
        //   // e.stopPropagation();
        //   navigate("/client/dashboard");
        // }}
      >
        <DialogHeader className="flex justify-between items-center">
          <div className="flex items-center justify-between w-full">
            <DialogTitle>Advertise with Us! </DialogTitle>
            <DialogClose asChild>
              <button
                className=""
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  navigate("/client/dashboard");
                }}
              >
                <X size={18} className="text-slate-400" />
              </button>
            </DialogClose>
          </div>
        </DialogHeader>{" "}
        <DialogDescription>
          Share more details about your requirements, and we'll craft a
          customized advertising proposal just for you.
        </DialogDescription>
        <ScrollArea className="max-h-[70vh] pr-4" viewportRef={null}>
          <Form {...form}>
            <form className="flex flex-col">
              <div className="grid grid-cols-2 gap-4">
                <div className="">
                  <div>
                    <FormField
                      control={form.control}
                      name="companyName"
                      render={({ field }) => {
                        return (
                          <FormItem className="">
                            <FormLabel className="flex justify-between">
                              <div>
                                Company Name
                                <span className="text-red-600 font-semibold"></span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                readOnly={true}
                                placeholder="Company Name..."
                                {...field}
                                className="bg-gray-200 text-gray-500 border border-gray-300"
                                onChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        );
                      }}
                    />
                    <FormField
                      control={form.control}
                      name="industry"
                      render={({ field }) => {
                        return (
                          <FormItem className="">
                            <FormLabel className="flex justify-between">
                              <div>
                                Industry
                                <span className="text-red-600 font-semibold"></span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                readOnly={true}
                                placeholder="Industry..."
                                {...field}
                                value={
                                  clientRecord?.data?.industry ?? field.value
                                }
                                className="bg-gray-200 text-gray-500 border border-gray-300"
                                onChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        );
                      }}
                    />
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => {
                        return (
                          <FormItem className="">
                            <FormLabel className="flex justify-between">
                              <div>
                                Country/City
                                <span className="text-red-600 font-semibold"></span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <ComboBoxCountryCity
                                value={
                                  field.value
                                    ? {
                                        countryName: field.value.country,
                                        cityName: field.value.city,
                                      }
                                    : undefined
                                }
                                onSelectCountryCity={(e) => {
                                  form.setValue("location", {
                                    country: e.countryName,
                                    city: e.cityName,
                                  });
                                }}
                                className="bg-gray-200 text-gray-500 border border-gray-300"
                              />
                            </FormControl>
                          </FormItem>
                        );
                      }}
                    />
                    <FormField
                      control={form.control}
                      name="contactPersonName"
                      render={({ field }) => {
                        return (
                          <FormItem className="">
                            <FormLabel className="flex justify-between">
                              <div>
                                Contact Person Name
                                <span className="text-red-600 font-semibold"></span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Contact Person Name..."
                                {...field}
                                value={field.value}
                                onChange={field.onChange}
                                className=" text-gray-500 bg-gray-200 border border-gray-300"
                              />
                            </FormControl>
                          </FormItem>
                        );
                      }}
                    />
                    <FormField
                      control={form.control}
                      name="contactNumber"
                      render={({ field }) => {
                        return (
                          <FormItem className="">
                            <FormLabel className="flex justify-between">
                              <div>
                                Contact Number
                                <span className="text-red-600 font-semibold"></span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Contact Number..."
                                {...field}
                                value={clientRecord?.data?.phoneNumber}
                                onChange={field.onChange}
                                className="bg-gray-200 text-gray-500 border border-gray-300"
                              />
                            </FormControl>
                          </FormItem>
                        );
                      }}
                    />
                    <FormField
                      control={form.control}
                      name="emailAddress"
                      render={({ field }) => {
                        return (
                          <FormItem className="">
                            <FormLabel className="flex justify-between">
                              <div>
                                Email Address
                                <span className="text-red-600 font-semibold"></span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Email Address..."
                                {...field}
                                value={clientRecord?.data?.companyEmail}
                                onChange={field.onChange}
                                className="bg-gray-200 text-gray-500 border border-gray-300"
                              />
                            </FormControl>
                          </FormItem>
                        );
                      }}
                    />
                  </div>
                  <div>
                    <FormField
                      control={form.control}
                      name="planType"
                      render={({ field }) => {
                        return (
                          <FormItem className="flex flex-col ">
                            <div>
                              <FormLabel className="mt-2">
                                Do you want us to provide the standard plan or
                                customize plan for me?
                              </FormLabel>
                              <FormMessage />
                            </div>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex gap-3"
                              >
                                <FormItem className="flex items-center gap-3">
                                  <FormControl>
                                    <RadioGroupItem value="Standard" />
                                  </FormControl>
                                  <FormLabel>
                                    Show me your standard plans
                                  </FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center gap-3">
                                  <FormControl>
                                    <RadioGroupItem value="Customized" />
                                  </FormControl>
                                  <FormLabel>
                                    I want a customize plan for my needs
                                  </FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                          </FormItem>
                        );
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div>
                    <FormField
                      control={form.control}
                      name="adFeatures"
                      render={() => (
                        <FormItem>
                          <FormLabel>
                            Which advertising feature are you looking for?
                          </FormLabel>
                          {form?.formState?.errors?.adFeatures?.message && (
                            <FormMessage />
                          )}
                          <FormDescription>
                            Please select as many as you can.
                          </FormDescription>
                          {checkBoxItems.map((val, index) => (
                            <FormField
                              key={index}
                              control={form.control}
                              name="adFeatures"
                              render={({ field }) => {
                                return (
                                  <FormItem
                                    key={index}
                                    className="grid grid-cols-2"
                                  >
                                    <div className="flex items-center gap-2">
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value
                                            .map((f) => f.feature)
                                            .includes(val)}
                                          onCheckedChange={(checked) =>
                                            checked
                                              ? field.onChange([
                                                  ...field.value,
                                                  {
                                                    feature: val,
                                                  },
                                                ])
                                              : field.onChange(
                                                  field.value.filter(
                                                    (f) => f.feature !== val
                                                  )
                                                )
                                          }
                                        />
                                      </FormControl>
                                      <FormLabel>{val}</FormLabel>
                                    </div>

                                    <div className="flex flex-col">
                                      <FormControl>
                                        <Select
                                          value={
                                            field.value.find(
                                              (v) => v.feature === val
                                            )?.featureDuration
                                          }
                                          defaultValue=""
                                          onValueChange={(e) => {
                                            const currentVal = form
                                              .getValues("adFeatures")
                                              .map((v) => {
                                                if (v.feature === val) {
                                                  return {
                                                    ...v,
                                                    featureDuration: e,
                                                  };
                                                }
                                                return v;
                                              });

                                            field.onChange(currentVal);
                                          }}
                                        >
                                          <SelectTrigger
                                            disabled={
                                              !field.value.some(
                                                (f) => f.feature === val
                                              )
                                            }
                                          >
                                            <SelectValue
                                              placeholder={
                                                "Select feature duration"
                                              }
                                            />
                                          </SelectTrigger>
                                          <SelectContent className="z-[9999]">
                                            <SelectItem value="1 Month">
                                              1 Month
                                            </SelectItem>
                                            <SelectItem value="3 Months">
                                              3 Months
                                            </SelectItem>
                                            <SelectItem value="6 Months">
                                              6 Months
                                            </SelectItem>
                                            <SelectItem value="12 Months">
                                              12 Months
                                            </SelectItem>
                                            <SelectItem value="No Idea">
                                              No Idea
                                            </SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </FormControl>
                                      {form?.formState?.errors?.adFeatures &&
                                        form
                                          .watch("adFeatures")
                                          .some((v) => v.feature === val) && (
                                          <p className="text-xs text-red-500">
                                            {
                                              form?.formState?.errors
                                                ?.adFeatures[0]?.featureDuration
                                                ?.message
                                            }
                                          </p>
                                        )}
                                    </div>
                                  </FormItem>
                                );
                              }}
                            />
                          ))}
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mt-3">
                    <FormField
                      control={form.control}
                      name="dateRequired"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex justify-between">
                            <div>When do you need the ads?</div>
                            <FormMessage />
                          </FormLabel>
                          <FormControl>
                            <Popover
                              open={openPopover}
                              onOpenChange={setOpenPopover}
                            >
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  id="date"
                                  className="justify-between font-normal w-full"
                                >
                                  {field.value
                                    ? new Date(field.value).toLocaleDateString()
                                    : "Select date"}
                                  <ChevronDownIcon />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto overflow-hidden p-0"
                                align="start"
                              >
                                <Calendar
                                  mode="single"
                                  disabled={(date) => {
                                    const today = new Date();
                                    today.setHours(0, 0, 0, 0);
                                    return date < today;
                                  }}
                                  selected={
                                    field.value
                                      ? new Date(field.value)
                                      : new Date()
                                  }
                                  captionLayout="dropdown"
                                  onSelect={(date) => {
                                    field.onChange(
                                      date
                                        ? date.toISOString()
                                        : new Date().toISOString()
                                    );
                                    setOpenPopover(false);
                                  }}
                                />
                              </PopoverContent>
                            </Popover>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mt-1/2">
                    <FormField
                      control={form.control}
                      name="budgetRange"
                      render={() => (
                        <FormItem>
                          <FormLabel>Budget Range</FormLabel>
                          <div className="flex gap-2">
                            <FormField
                              control={form.control}
                              name="budgetRange.currencyId"
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Select
                                      value={field.value}
                                      onValueChange={field.onChange}
                                    >
                                      <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select Currency" />
                                      </SelectTrigger>

                                      <SelectContent className="z-[9999]">
                                        {mockCurrencies.map(
                                          (currency, index) => {
                                            return (
                                              <SelectItem
                                                key={index}
                                                value={currency.isoCode}
                                              >
                                                {currency.symbol} (
                                                {currency.isoCode})
                                              </SelectItem>
                                            );
                                          }
                                        )}
                                      </SelectContent>
                                    </Select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="budgetRange.budgetFrom"
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      placeholder="Budget From"
                                      {...field}
                                      value={field.value}
                                      onChange={field.onChange}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="budgetRange.budgetTo"
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      placeholder="Budget To"
                                      {...field}
                                      value={field.value}
                                      onChange={field.onChange}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <FormField
                  control={form.control}
                  name="additionalRequest"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex justify-between">
                        <p>
                          If you have any additional requests for your
                          advertisement, please let us know.
                        </p>
                        <FormMessage />
                      </FormLabel>
                      <FormControl>
                        <BasicTextEditor
                          editorVal={field.value ?? ""}
                          valSetter={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="mt-4 self-center">
                <FormField
                  control={form.control}
                  name="reCaptchaToken"
                  render={({ field }) => (
                    <FormItem>
                      <FormMessage />
                      <FormControl>
                        <ReCAPTCHA
                          sitekey={clientKey}
                          onChange={(val) => {
                            if (!val) {
                              console.log("Error generating reCaptcha token");
                              return;
                            }
                            field.onChange(val);
                          }}
                          ref={reCaptchaRef}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </form>
          </Form>
        </ScrollArea>
        <DialogDescription className="text-center">
          We're here to ensure to meet your needs. Expect a response from us
          within 24 business hours.
        </DialogDescription>
        <DialogFooter>
          <Button
            disabled={createAdvertiseRequestMutation.isPending}
            type="submit"
            onClick={form.handleSubmit(
              (data) => handleOnSubmit(data),
              (errors) => {
                console.error(errors);
              }
            )}
          >
            Send My Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GetAQuoteFormDialogClient;
