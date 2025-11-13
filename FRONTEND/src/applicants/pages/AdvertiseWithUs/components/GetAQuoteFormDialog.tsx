import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import ComboBoxCountryCity from "@/applicants/shared/ComboBox/ComboBoxCountryCity";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogDescription,
  DialogTitle,
  DialogFooter,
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
import { useTranslation } from "@/provider/translation-provider";
import { RootState } from "@/redux/store";
import { createAdvertiseRequest } from "@/services/applicant/AdvertiseRequestService";
import { ClientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormLabel } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { ChevronDownIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { z } from "zod";

const clientKey = import.meta.env.VITE_RECAPTCHA_CLIENT_KEY;

interface Currency {
  id: number;
  name: string;
  symbol: string;
  isoCode: string;
}

const checkBoxItems: Array<string> = [
  "Job Advertisement",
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
  planType: z.union([
    z.literal("Standard", {
      message: "Please select your plan",
    }).optional(),
    z.literal("Customized", {
      message: "Please select your plan",
    }).optional(),
  ]),
  adFeatures: z
    .array(
      z.object({
        feature: z.string().optional(),
        featureDuration: z.string().optional(),
      })
  ).refine(
  (features) => features.every(f => !f.feature || (f.feature && f.featureDuration)),
    {
      message: "If a feature is selected, its duration must also be selected.",
    }
  ),
  dateRequired: z.string().datetime().optional(),
  budgetRange: z.object({
    currencyId: z.string().optional(),
    budgetFrom: z.preprocess(
      (val) => {
        const parsed = parseInt(val as string);
        return isNaN(parsed) ? undefined : parsed;
      },
      z.number().optional()
    ),
    budgetTo: z.preprocess(
      (val) => {
        const parsed = parseInt(val as string);
        return isNaN(parsed) ? undefined : parsed;
      },
      z.number().optional()
    ),
  }).refine(
    (data) => {
      if(data.budgetFrom !== undefined && data.budgetTo !== undefined) {
        return data.budgetTo >= data.budgetFrom;
      }

      return true;
    },
    {
      message: "Please ensure your maximum budget is not less than your minimum budget.",
      path: ["budgetTo"]
    }
  ),
  additionalRequest: z.string().optional(),
  reCaptchaToken: z.string(),
});

type GetAQuoteRequest = z.infer<typeof schema>;

const GetAQuoteFormDialog = () => {
  const [openPopover, setOpenPopover] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const reCaptchaRef = useRef(null);
  //client only
  const loginToken = useSelector((state: RootState) => state.auth.accessToken);
  const isAuthenticated = loginToken ? true : false;
  const clientService = new ClientProfileService();
  const clientProfile = useQuery({
    queryKey: ["clientID"],
    queryFn: () => clientService.getMainProfile(),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (clientProfile.data) {
      form.reset({
        ...form.getValues(),
        companyName: clientProfile.data.companyName ?? "",
        industry: clientProfile.data.industry ?? "",
        contactNumber: clientProfile.data.phoneNumber ?? "",
        emailAddress: clientProfile.data.companyEmail ?? "",
        location: {
          country: clientProfile.data.country ?? "",
          city: clientProfile.data.city ?? "",
        },
        contactPersonName: clientProfile.data.personInCharge ?? "",
      });
    }
  }, [clientProfile.data]);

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
      toast.loading("Creating request...", { id: "request" });
    },
    mutationFn: createAdvertiseRequest,
    mutationKey: ["create-advertise-request"],
    onSuccess: () => {
      toast.dismiss("request");
      toast.success("Successfully created your quote request!");
      setOpenDialog(false);
      form.reset();
      console.log("success");
    },
    onError: (error: AxiosError) => {
      toast.dismiss("request");
      toast.success(error.message);
      setOpenDialog(false);
      form.reset();
      console.log("error");
    },
  });

  const handleOnSubmit = (data: GetAQuoteRequest) => {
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
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { t } = useTranslation();
  return (
    <Dialog
      open={openDialog}
      onOpenChange={(val) => {
        if (val) {
          document.body.classList.add("!pointer-events-auto");
        } else {
          document.body.classList.remove("!pointer-events-auto");
          if (reCaptchaRef.current) {
            reCaptchaRef.current.reset();
          }
        }
        setOpenDialog(val);
      }}
    >
      <DialogTrigger asChild>
        <Button className="md:py-8 px-16 text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl font-semibold">
          {t("advertise.getQuote")}
        </Button>
      </DialogTrigger>
      <DialogContent
        tabIndex={undefined}
        onFocus={(e) => e.preventDefault()}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
        }}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onFocusCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className="max-w-[1000px] max-h-[900px]"
      >
        <DialogTitle>Advertise with Us!</DialogTitle>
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
                                <span className="text-red-600 font-semibold">
                                  {" "}
                                  *
                                </span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                disabled={isAuthenticated}
                                placeholder="Company Name..."
                                {...field}
                                value={field.value}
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
                                <span className="text-red-600 font-semibold">
                                  {" "}
                                  *
                                </span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                disabled={isAuthenticated}
                                placeholder="Industry..."
                                {...field}
                                value={field.value}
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
                                <span className="text-red-600 font-semibold">
                                  {" "}
                                  *
                                </span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <ComboBoxCountryCity
                                disable={true}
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
                                <span className="text-red-600 font-semibold">
                                  {" "}
                                  *
                                </span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Contact Person Name..."
                                {...field}
                                value={field.value}
                                onChange={field.onChange}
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
                                <span className="text-red-600 font-semibold">
                                  {" "}
                                  *
                                </span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                disabled={isAuthenticated}
                                placeholder="Contact Number..."
                                {...field}
                                value={field.value}
                                onChange={field.onChange}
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
                                <span className="text-red-600 font-semibold">
                                  {" "}
                                  *
                                </span>
                              </div>
                              <FormMessage />
                            </FormLabel>
                            <FormControl>
                              <Input
                                disabled={isAuthenticated}
                                placeholder="Email Address..."
                                {...field}
                                value={field.value}
                                onChange={field.onChange}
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
                                          <SelectContent>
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
                            <div>
                              When do you need the advertisement?
                              <span className="text-red-600 font-semibold">
                               
                              </span>
                            </div>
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
                                  disabled={{ before: today }}
                                  mode="single"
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
                          <FormLabel>
                            Budget Range
                          </FormLabel>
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
                                      <SelectContent>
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

export default GetAQuoteFormDialog;
