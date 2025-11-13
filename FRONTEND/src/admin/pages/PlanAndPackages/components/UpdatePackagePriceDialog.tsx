import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  INewPackagePrice,
  IOldPackagePrice,
  IPackagePriceHistory,
} from "@/models/adminModels/IPackagePriceMaster";
import { QueryParams } from "@/models/adminModels/queryparams";
import {
  generateHistoryExcel,
  getPackagePriceById,
  getPackagePriceHistoryById,
  updatePackagePrice,
} from "@/services/admin/packagepricemaster/package-price-master-service";
import { zodResolver } from "@hookform/resolvers/zod";
import { formatDate } from "@/helpers/dateFormatter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import {
  Binoculars,
  Newspaper,
  Image,
  Video,
  ArrowUpDown,
  Search,
  Download,
  CirclePlus,
  Trash,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Label } from "@/components/ui/label";
import { useFilter } from "@/admin/hooks/useFilter";
const pesoSign = "\u20B1"; // PHP Peso Sign
type UpdatePackagePriceDialog = {
  open: boolean;
  isOpen: (open: boolean) => void;
  packagePriceId: number;
};
const dateSchema = z
  .string()
  .optional()
  .refine(
    (value) => {
      if (!value) return true; // allow undefined

      const parsedDate = new Date(value);
      if (isNaN(parsedDate.getTime())) return false;

      // Strip time part from both dates for a date-only comparison
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      parsedDate.setHours(0, 0, 0, 0);

      return parsedDate >= today;
    },
    {
      message: "Date must be today or a future date",
    }
  );

const updateFormSchema = z
  .object({
    jobAdCredits: z.coerce
      .number()
      .int()
      .gte(0, "Job Ad Credits must be greater than or equal to 0"),
    scoutEmailCredits: z.coerce
      .number()
      .int()
      .gte(0, "Scout Email Credits must be greater than or equal to 0"),
    bannerAdCredits: z.coerce
      .number()
      .int()
      .gte(0, "Banner Ad Credits must be greater than or equal to 0"),
    videoAdCredits: z.coerce
      .number()
      .int()
      .gte(0, "Video Ad Credits must be greater than or equal to 0"),
    packagePrice: z.coerce
      .number()
      .min(0, "Price must be greater than or equal to 0.")
      .refine((val) => Number.isFinite(val), {
        message: "Price must be a valid number.",
      })
      .refine(
        (val) => {
          const [intPart, decPart = ""] = val.toString().split(".");
          return intPart.length <= 8 && decPart.length <= 2;
        },
        {
          message:
            "Price must have up to 8 digits before and 2 digits after the decimal.",
        }
      ),
    vat: z.coerce
      .number()
      .min(0, "VAT must be greater than or equal to 0.")
      .refine((val) => Number.isFinite(val), {
        message: "VAT must be a valid number.",
      })
      .refine(
        (val) => {
          const [intPart, decPart = ""] = val.toString().split(".");
          return intPart.length <= 3 && decPart.length <= 2;
        },
        {
          message:
            "VAT must have up to 3 digits before and 2 digits after the decimal.",
        }
      ),
    reflectToClient: z.boolean().default(false),
    startDate: dateSchema,
    startTime: z.string().optional(),
    sellingPoints: z.array(z.string()),
  })
  .refine((data) => (!data.reflectToClient ? !!data.startDate : true), {
    message: `Start Date is required when "To reflect it right away" is disabled.`,
    path: ["startDate"],
  })
  .refine((data) => (!data.reflectToClient ? !!data.startTime : true), {
    message: `Start Time is required when "To reflect it right away" is enabled.`,
    path: ["startTime"],
  });

type UpdatePackagePrice = z.infer<typeof updateFormSchema>;
const UpdatePackagePriceDialog = ({
  open,
  isOpen,
  packagePriceId,
}: UpdatePackagePriceDialog) => {
  const [filterValue, setFilterValue] = useState<string>("");
  // const [sellingPoints, setSellingPoints] = useState<string[]>([]);
  const [inputs, setInputs] = useState<string[]>([""]);

  // const [searchTerm, setSearchTerm] = useState<string>("");
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);
  const { searchTerm, triggerFilter, handleFilter } = useFilter();
  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("revisionCode");
  const [triggerQuery, setTriggerQuery] = useState(false);
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page + 1,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
  });

  const {
    data: packagePriceData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["PackagePriceMasterData", packagePriceId],
    queryFn: () => getPackagePriceById(packagePriceId),
    enabled: !!packagePriceId,
    staleTime: 5000,
  });
  const {
    data: packagePriceHistoryData,
    isLoading: isPackagePriceHistoryLoading,
    error: errorPackagePriceHistory,
    refetch: refetchPackagePriceHistory,
  } = useQuery({
    queryKey: ["PackagePriceHistoryData", packagePriceId, queryParams],
    queryFn: () => getPackagePriceHistoryById(packagePriceId, queryParams),
    staleTime: 5000,
    enabled: !!packagePriceId || searchTerm !== "",
  });
  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page + 1, // convert 0-indexed page to 1-indexed for the API
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  const form = useForm<z.infer<typeof updateFormSchema>>({
    resolver: zodResolver(updateFormSchema),
    defaultValues: {
      jobAdCredits: 0,
      scoutEmailCredits: 0,
      bannerAdCredits: 0,
      videoAdCredits: 0,
      sellingPoints: [],
      reflectToClient: false,
      startDate: undefined,
      startTime: undefined,
      vat: 0,
      packagePrice: 0,
    },
  });
  const onSubmit = (values: z.infer<typeof updateFormSchema>, e: any) => {
    //e.preventDefault();
    //console.log("dasdasdas");
    // console.log("id", packagePriceId);
    // console.log("old", packagePriceData?.packages[0]);
    if (!packagePriceData?.packages?.[0]) return;
    const newPackagePrice: INewPackagePrice = {
      newPackageType: packagePriceData.packages[0].packageType,
      newPackagePrice: values.packagePrice,
      newJobAdCredits: values.jobAdCredits,
      newVideoAdCredits: values.videoAdCredits,
      newBannerAdCredits: values.bannerAdCredits,
      newScoutEmailCredits: values.scoutEmailCredits,
      newVat: values.vat,
      newSellingPoints: inputs,
      newReflectToClient: values.reflectToClient,
      newDate: values.reflectToClient == false ? values.startDate : "",
      newTime: values.reflectToClient == false ? values.startTime : "",
    };
    const oldPackagePrice: IOldPackagePrice = {
      oldPackageType: packagePriceData.packages[0].packageType,
      oldPackagePrice: packagePriceData.packages[0].packagePrice,
      oldJobAdCredits: packagePriceData.packages[0].jobAdCredits,
      oldVideoAdCredits: packagePriceData.packages[0].videoAdCredits,
      oldBannerAdCredits: packagePriceData.packages[0].bannerAdCredits,
      oldScoutEmailCredits: packagePriceData.packages[0].scoutEmailCredits,
      oldVat: packagePriceData.packages[0].vat,
      oldSellingPoints: packagePriceData.packages[0].sellingPoints,
      oldReflectToClient: packagePriceData.packages[0].reflectToClient,
      oldDate: packagePriceData.packages[0].startDate,
      oldTime: packagePriceData.packages[0].startTime,
    };

    const nochanges =
      oldPackagePrice.oldPackageType == newPackagePrice.newPackageType &&
      oldPackagePrice.oldPackagePrice == newPackagePrice.newPackagePrice &&
      oldPackagePrice.oldJobAdCredits == newPackagePrice.newJobAdCredits &&
      oldPackagePrice.oldVideoAdCredits == newPackagePrice.newVideoAdCredits &&
      oldPackagePrice.oldBannerAdCredits ==
        newPackagePrice.newBannerAdCredits &&
      oldPackagePrice.oldScoutEmailCredits ==
        newPackagePrice.newScoutEmailCredits &&
      oldPackagePrice.oldVat == newPackagePrice.newVat &&
      oldPackagePrice.oldSellingPoints == newPackagePrice.newSellingPoints &&
      oldPackagePrice.oldReflectToClient == newPackagePrice.newReflectToClient;

    if (nochanges) {
      toast.warning("No changes detected.");
      return;
    }

    updateMutation.mutate({
      newPackagePrice,
      oldPackagePrice,
      packagePriceId,
    });
  };

  const addInput = () => {
    setInputs((prev) => [...prev, ""]); // Add a new empty input to the list
  };

  const removeInput = (index: number) => {
    setInputs((prev) => prev.filter((_, i) => i !== index)); // Remove the input at the specified index
  };
  const updateInputValue = (index: number, value: string) => {
    const updatedInputs = [...inputs];
    updatedInputs[index] = value; // Update specific input
    setInputs(updatedInputs);
  };

  useEffect(() => {
    if (packagePriceData && !isLoading) {
      const firstPackage = packagePriceData.packages?.[0] || {};

      const loadedSellingPoints = Array.isArray(firstPackage.sellingPoints)
        ? firstPackage.sellingPoints
        : [];

      form.setValue("sellingPoints", loadedSellingPoints);
      setInputs(loadedSellingPoints);
      form.setValue("jobAdCredits", firstPackage.jobAdCredits || 0);
      form.setValue("scoutEmailCredits", firstPackage.scoutEmailCredits || 0);
      form.setValue("bannerAdCredits", firstPackage.bannerAdCredits || 0);
      form.setValue("videoAdCredits", firstPackage.videoAdCredits || 0);
      form.setValue("packagePrice", firstPackage.packagePrice || 0);
      form.setValue("vat", firstPackage.vat || 0);
      form.setValue("reflectToClient", firstPackage.reflectToClient || false);
      form.setValue(
        "startDate",
        firstPackage?.startDate
          ? new Date(firstPackage.startDate).toISOString().split("T")[0] // returns YYYY-MM-DD
          : ""
      );
      form.setValue(
        "startTime",
        firstPackage?.startTime
          ? new Date(`1970-01-01T${firstPackage.startTime}Z`)
              .toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })
              .padStart(5, "0") // Ensures "09:00" not "9:00"
          : ""
      );
    }
  }, [packagePriceData, isLoading]);

  const previousReflect = useRef(false);

  const reflectToClient =
    packagePriceData?.packages?.[0].reflectToClient ?? false;

  useEffect(() => {
    if (reflectToClient && !previousReflect.current) {
      // Just changed from false to true → clear once
      form.setValue("startDate", "");
      form.setValue("startTime", "");
    }

    previousReflect.current = reflectToClient;
  }, [reflectToClient, form]);
  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    mutationFn: (data: {
      newPackagePrice: INewPackagePrice;
      oldPackagePrice: IOldPackagePrice;
      packagePriceId: number;
    }) =>
      updatePackagePrice(
        data.newPackagePrice,
        data.oldPackagePrice,
        data.packagePriceId
      ),
    onMutate: () =>
      toast.loading("Updating Package...", { id: "updating-package" }),
    onSuccess: (success: any) => {
      queryClient.invalidateQueries({
        queryKey: ["PackagePriceMasterData"],
      });
      queryClient.refetchQueries({
        queryKey: ["PackagePriceMasterData"],
      });
      queryClient.invalidateQueries({
        queryKey: ["PackagePriceHistoryData", packagePriceId, queryParams],
      });
      queryClient.refetchQueries({
        queryKey: ["PackagePriceHistoryData", packagePriceId, queryParams],
      });
      toast.dismiss("updating-package");
      toast.success(success.message);
      isOpen(false);
      // form.reset();
    },
    onError: (error: any) => {
      toast.dismiss("updating-package");
      toast.error(error.response?.data.message);
    },
  });

  const generateExcelMutation = useMutation({
    mutationFn: generateHistoryExcel,
    onSuccess: ({ data, headers }) => {
      if (data instanceof ArrayBuffer) {
        const blob = new Blob([data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        // Extract filename from Content-Disposition header
        let filename = "package_price_history.xlsx"; // Default filename
        const contentDisposition = headers["content-disposition"];

        if (contentDisposition) {
          const match = contentDisposition.match(/filename="(.+?)"/);
          if (match && match[1]) {
            filename = match[1];
          }
        }

        // Create a Blob URL and trigger download
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        console.error("Error: Data received is not a valid ArrayBuffer");
      }
    },
    onError: (error) => {
      console.error("Error generating Excel file:", error);
    },
  });

  const handleDownloadExcel = () => {
    generateExcelMutation.mutate(packagePriceId);
  };

  useEffect(() => {
    if (!isOpen) {
      form.reset();
    }
  }, [isOpen, form]);

  const columns: ColumnDef<IPackagePriceHistory, unknown>[] = [
    {
      accessorKey: "revisionCode",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("revisionCode");
            setSortOrder(newSortOrder);
          }}
        >
          Revision Code
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "packageType",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("packageType");
            setSortOrder(newSortOrder);
          }}
        >
          Package Type
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "contentModified",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("contentModified");
            setSortOrder(newSortOrder);
          }}
        >
          Content Modified
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "updateBy",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("updateBy");
            setSortOrder(newSortOrder);
          }}
        >
          Update By
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "updateDate",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("updateDate");
            setSortOrder(newSortOrder);
          }}
        >
          Update Date
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        return formatDate(row.original.updateDate);
      },
    },
  ];

  return (
    <Dialog open={open} onOpenChange={isOpen}>
      <DialogContent className="w-full max-w-[55vw]">
        {/* Header Section */}
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Update Price Package
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Once updated, the changes will be saved to the history.
          </DialogDescription>
          <ul className="my-1 list-none [&>li]:mt-1">
            <li className="font-semibold text-sm">
              Package ID: {packagePriceId}{" "}
            </li>
            <li className="font-semibold text-sm">
              Package Name: {packagePriceData?.packages[0].packageType}
            </li>
            <li className="font-semibold text-sm">
              Validity:{" "}
              {parseInt(packagePriceData?.packageValidityInMonths) > 1
                ? `${packagePriceData?.packageValidityInMonths} Months`
                : `${packagePriceData?.packageValidityInMonths} Month`}
            </li>
          </ul>
        </DialogHeader>

        {/* Tabs Section */}
        <Tabs defaultValue="update" className="w-full">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="update">Update</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="update" className="">
            {/* Additional Content Section */}
            <Card className="shadow-md border rounded-lg">
              <CardContent className="p-2">
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-1"
                  >
                    {/* Job Ad Credits */}
                    <FormField
                      control={form.control}
                      name="jobAdCredits"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-x-1">
                          <FormLabel className="flex items-center text-sm font-semibold border-2 border-gray-300 bg-white px-2 py-1 w-60 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                            <Newspaper className="w-5 h-4 text-gray-600" />
                            Job Ad Credits
                          </FormLabel>
                          <div className="w-full">
                            <FormControl className="">
                              <Input
                                type="text"
                                className="h-8 -mt-2 w-full"
                                onInput={(e) => {
                                  const target = e.target as HTMLInputElement;
                                  if (target.value.length > 11) {
                                    target.value = target.value.slice(0, 11);
                                  }
                                }}
                                {...field}
                                onChange={(e) => {
                                  const intVal = parseInt(e.target.value, 10);
                                  field.onChange(isNaN(intVal) ? 0 : intVal);
                                }}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {/* Scout Email Credits */}
                    <FormField
                      control={form.control}
                      name="scoutEmailCredits"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-x-1">
                          <FormLabel className="flex items-center text-sm font-semibold border-2 border-gray-300 bg-white px-2 py-1 w-60 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                            <Binoculars className="w-5 h-4 text-gray-600" />
                            Scout Email Credits
                          </FormLabel>

                          <div className="w-full">
                            <FormControl>
                              <Input
                                type="text"
                                className="h-8 -mt-2 w-full"
                                onInput={(e) => {
                                  const target = e.target as HTMLInputElement;
                                  if (target.value.length > 11) {
                                    target.value = target.value.slice(0, 11);
                                  }
                                }}
                                {...field}
                                onChange={(e) => {
                                  const intVal = parseInt(e.target.value, 10);
                                  field.onChange(isNaN(intVal) ? 0 : intVal);
                                }}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Video Ad Credits */}
                    <FormField
                      control={form.control}
                      name="videoAdCredits"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-x-1">
                          <FormLabel className="flex items-center text-sm font-semibold border-2 border-gray-300 bg-white px-2 py-1 w-60 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                            <Video className="w-5 h-4 text-gray-600" />
                            Video Ad Credits
                          </FormLabel>
                          <div className="w-full">
                            <FormControl>
                              <Input
                                type="text"
                                className="h-8 -mt-2 w-full"
                                onInput={(e) => {
                                  const target = e.target as HTMLInputElement;
                                  if (target.value.length > 11) {
                                    target.value = target.value.slice(0, 11);
                                  }
                                }}
                                {...field}
                                onChange={(e) => {
                                  const intVal = parseInt(e.target.value, 10);
                                  field.onChange(isNaN(intVal) ? 0 : intVal);
                                }}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {/* Banner Ad Credits */}
                    <FormField
                      control={form.control}
                      name="bannerAdCredits"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-x-1">
                          <FormLabel className="flex items-center text-sm font-semibold border-2 border-gray-300 bg-white px-2 py-1 w-60 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                            <Image className="w-5 h-4 text-gray-600" />
                            Banner Ad Credits
                          </FormLabel>

                          <div className="w-full">
                            <FormControl>
                              <Input
                                type="text"
                                className="h-8 -mt-2"
                                onInput={(e) => {
                                  const target = e.target as HTMLInputElement;
                                  if (target.value.length > 11) {
                                    target.value = target.value.slice(0, 11);
                                  }
                                }}
                                {...field}
                                onChange={(e) => {
                                  const intVal = parseInt(e.target.value, 10);
                                  field.onChange(isNaN(intVal) ? 0 : intVal);
                                }}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Separator />
                    <FormField
                      name="sellingPoints"
                      render={() => (
                        <FormItem>
                          <FormLabel className="font-semibold text-s">
                            Selling Points
                          </FormLabel>
                          <FormControl>
                            <div className="grid grid-cols-1 gap-2 w-full">
                              {inputs.map((value, index) => (
                                <div
                                  key={index}
                                  className="flex space-x-2 w-full"
                                >
                                  <Input
                                    type="text"
                                    placeholder="Enter selling point..."
                                    className="h-8 text-sm"
                                    value={value}
                                    onChange={(e) =>
                                      updateInputValue(index, e.target.value)
                                    }
                                  />
                                  {index !== 0 &&
                                    index === inputs.length - 1 && (
                                      <Button
                                        onClick={() => removeInput(index)}
                                        variant="destructive"
                                      >
                                        <Trash />
                                      </Button>
                                    )}
                                </div>
                              ))}
                            </div>
                          </FormControl>
                          <FormMessage />
                          <div className="flex justify-end w-full">
                            <Button
                              onClick={(e) => {
                                e.preventDefault();
                                addInput();
                              }}
                              className="flex items-center gap-1 text-sm h-8 dark:bg-[hsl(20_8%_12%)]"
                              variant="outline"
                            >
                              <CirclePlus /> Add Selling Point
                            </Button>
                          </div>
                        </FormItem>
                      )}
                    />
                    <Separator />
                    <div className="grid grid-cols-3 space-x-2">
                      <div>
                        <Label>Package Validity</Label>
                        <div>
                          <Input
                            value={
                              parseInt(
                                packagePriceData?.packageValidityInMonths
                              ) > 1
                                ? `${packagePriceData?.packageValidityInMonths} MONTHS`
                                : `${packagePriceData?.packageValidityInMonths} MONTH`
                            }
                            disabled={true}
                            className="mt-1 h-8"
                          />
                        </div>
                      </div>
                      <div>
                        {/* <span className="text-sm font-semibold">Price</span> */}

                        <div>
                          <FormField
                            control={form.control}
                            name="packagePrice"
                            defaultValue=""
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Package Price</FormLabel>
                                <FormControl>
                                  <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                                    <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground">
                                      {pesoSign}
                                    </span>
                                    <Input
                                      type="text"
                                      inputMode="decimal"
                                      placeholder="0.00"
                                      className="-me-px z-10 ps-6 shadow-none h-8 -mt-1"
                                      value={field.value}
                                      onChange={(e) => {
                                        let val = e.target.value;

                                        if (val === "") {
                                          field.onChange("");
                                          return;
                                        }

                                        val = val.replace(/[^0-9.]/g, "");

                                        const parts = val.split(".");
                                        if (parts.length > 2) {
                                          val =
                                            parts[0] +
                                            "." +
                                            parts.slice(1).join("");
                                        }

                                        if (/^0[0-9]/.test(val)) {
                                          val = val.replace(/^0+/, "");
                                        }

                                        const [intPart, decPart] =
                                          val.split(".");
                                        if (intPart.length > 8) return; // Prevent more than 8 digits before dot
                                        if (decPart?.length > 2) return; // Prevent more than 2 digits after dot

                                        field.onChange(val);
                                      }}
                                    />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      <div>
                        {/* <span className="text-sm font-semibold">VAT%</span> */}
                        <div>
                          <FormField
                            control={form.control}
                            name="vat"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>VAT%</FormLabel>
                                <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                                  <FormControl>
                                    <Input
                                      className="-mt-1 h-8"
                                      placeholder="12"
                                      onInput={(e) => {
                                        const target =
                                          e.target as HTMLInputElement;
                                        if (target.value.length > 2) {
                                          target.value = target.value.slice(
                                            0,
                                            2
                                          );
                                        }
                                      }}
                                      {...field}
                                      onChange={(e) => {
                                        let val = e.target.value;

                                        if (val === "") {
                                          field.onChange("");
                                          return;
                                        }

                                        val = val.replace(/[^0-9.]/g, "");

                                        const parts = val.split(".");
                                        if (parts.length > 2) {
                                          val =
                                            parts[0] +
                                            "." +
                                            parts.slice(1).join("");
                                        }

                                        if (/^0[0-9]/.test(val)) {
                                          val = val.replace(/^0+/, "");
                                        }

                                        const [intPart, decPart] =
                                          val.split(".");
                                        if (intPart.length > 3) return; // Prevent more than 8 digits before dot
                                        if (decPart?.length > 2) return; // Prevent more than 2 digits after dot

                                        field.onChange(val);
                                      }}
                                    />
                                  </FormControl>
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <FormField
                      control={form.control}
                      name="reflectToClient"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-x-2">
                          <FormLabel
                            htmlFor="reflect-to-client"
                            className="flex items-center space-x-2 pt-1 italic text-xs"
                          >
                            To reflect it right away [Client Module]
                          </FormLabel>

                          <FormControl>
                            <Switch
                              className="h-5"
                              id="reflect-to-client"
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {!form.watch("reflectToClient") && (
                      <div className="grid grid-cols-2 items-end space-x-2 gap-4">
                        <div>
                          <span className="text-1xl font-bold">
                            Schedule Plan Update
                          </span>
                          <FormField
                            control={form.control}
                            name="startDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Start Date</FormLabel>
                                <FormControl>
                                  <Input
                                    type="date"
                                    className="block dark:[color-scheme:dark]"
                                    min={new Date().toISOString().split("T")[0]}
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div>
                          <span className="text-sm font-semibold"></span>
                          <FormField
                            control={form.control}
                            name="startTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Time</FormLabel>
                                <FormControl>
                                  <Input
                                    type="time"
                                    className="block dark:[color-scheme:dark]"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    )}
                    <div>
                      <Button
                        className="h-8 text-sm"
                        type="submit"
                        variant="default"
                        disabled={
                          updateMutation.isPending == true ? true : false
                        }
                      >
                        Save
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="w-full ">
            {/* Additional Content Section */}
            <Card className="shadow-md border rounded-lg">
              <CardContent className="p-4 space-y-2 w-full">
                <div className="flex flex-wrap items-center justify-between w-full gap-4">
                  {/* Left Side - Generate History Button (Fully Left-Aligned) */}
                  <div className="flex">
                    <Button
                      onClick={handleDownloadExcel}
                      className="flex items-center gap-2"
                    >
                      <Download />
                      Generate History
                    </Button>
                  </div>

                  {/* Right Side - Filter Input & Search Button */}
                  <div className="flex items-center gap-2">
                    <Input
                      className="w-[300px] rounded text-primary"
                      placeholder="Filter revision code or date..."
                      value={filterValue}
                      onChange={(e) => setFilterValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleFilter(filterValue);
                        }
                      }}
                    />
                    <Button
                      onClick={(e) => {
                        e.preventDefault();
                        handleFilter(filterValue);
                      }}
                      className="flex items-center gap-2"
                    >
                      <Search />
                      Search
                    </Button>
                  </div>
                </div>
                <div className="w-full overflow-x-auto">
                  <DataTableAdmin
                    data={packagePriceHistoryData?.items || []}
                    columns={columns}
                    isLoading={isLoading}
                    sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
                    pageCount={packagePriceHistoryData?.totalPages || 0}
                    onSortingChange={(newSorting) => {
                      if (newSorting.length) {
                        setSortBy(newSorting[0].id);
                        setSortOrder(newSorting[0].desc ? "desc" : "asc");
                      }
                    }}
                    pagination={{
                      pageSize: pageSize,
                      pageIndex: page,
                      pageCount: packagePriceHistoryData?.totalPages || 1,
                      hasNextPage:
                        packagePriceHistoryData?.hasNextPage || false,
                      hasPreviousPage:
                        packagePriceHistoryData?.hasPreviousPage || false,
                    }}
                    onPageSizeChange={handlePageSizeChange}
                    onPageIndexChange={handlePageChange}
                    tableHeight={"max-h-[40vh] overflow-y-auto"}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
export default UpdatePackagePriceDialog;
