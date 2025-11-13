import React, { useEffect, useState, useRef, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { RefreshCcw, SquarePen, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";
import {
  editBanner,
  repostBanner,
  saveBanner,
  getBannerAdCredits,
  deleteBanner,
  getBannerCalendarDate,
} from "@/services/client/Banner/ServicesBanner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, FormItem } from "@/components/ui/form";

import { Calendar, CalendarDateTemplateEvent } from "primereact/calendar";
import "primereact/resources/themes/lara-light-indigo/theme.css";

import SuccesView from "./components/SuccesView";
import { getBannerList } from "@/services/client/Banner/ServicesBanner";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Controller, useForm } from "react-hook-form";
import moment from "moment";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ICreateBannerRequest,
  IEditBannerRequest,
  IRepostBannerRequest,
} from "@/models/clientModels/Banner/IBanner";
import { AxiosError } from "axios";
import { format1 } from "@/helpers/dateFormatter";
import InsufficientCreditDialog from "./components/InsufficientCreditDialog";
import { IEventResponseType } from "@/models/masterModels/RealTimeResponse/EventResponseType";
import { useReactQuerySubscription } from "@/hooks/use-react-query-subscription";
import { useNavigate } from "react-router-dom";
import { QueryParams } from "@/models/adminModels/queryparams";

import PaginationClient from "@/client/layouts/PaginationClient";
import { CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import TermsAndConditionDialog from "@/client/shared/TermsAndConditionDialog";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

const DeleteConfirmationDialog = React.lazy(() =>
  import("@/client/shared/DeleteConfirmationDialog").then((module) => ({
    default: module.DeleteConfirmationDialog,
  }))
);
interface HighlightDate {
  year: number;
  month: number;
  day: number;
  availability: number;
}

interface IBannerCalendarSlots {
  date: string;
  count: number;
}

interface BannerList extends IEventResponseType {
  id: number;
  fileName: string;
  bannerName: string;
  fileExtension: string;
  filePath: string;
  fileTypeID: string;
  valid_from: string;
  valid_to: string;
  period_type: number;
  period_no: string;
  isExpired: number;
  view_count: number;
  isActive: number;
  getTimeAgo: string;
  createdDate: string;
  updatedDate: string;
  isDeleted: number;
  isSuspended: boolean;
}
const bannerPostMAX = 10;

const BannerCreationFormSchema = z
  .object({
    action: z.enum(["Create", "Repost", "Edit"]),
    BannerFilePath: z.instanceof(File).optional(),
    selectedStartDate: z.date().optional(),
    noMonths: z.number().optional(),
    bannerName: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.action == "Create") {
      if (!data.BannerFilePath) {
        ctx.addIssue({
          code: "custom",
          path: ["BannerFilePath"],
          message: "Please select the banner file to upload",
        });
      }

      if (!data.noMonths) {
        ctx.addIssue({
          code: "custom",
          path: ["noOfMonths"],
          message: "Please select the number of months",
        });
      }

      if (!data.noMonths) {
        ctx.addIssue({
          code: "custom",
          path: ["selectedStartDate"],
          message: "Please select the start date",
        });
      }

      return;
    }

    if (data.action == "Edit") {
      if (!data.BannerFilePath) {
        ctx.addIssue({
          code: "custom",
          path: ["BannerFilePath"],
          message: "Please select the banner file to upload",
        });
      }

      return;
    }

    if (data.action == "Repost") {
      if (!data.noMonths) {
        ctx.addIssue({
          code: "custom",
          path: ["noOfMonths"],
          message: "Please select the number of months",
        });
      }

      if (!data.selectedStartDate) {
        ctx.addIssue({
          code: "custom",
          path: ["selectedStartDate"],
          message: "Please select the start date",
        });
      }

      return;
    }
  });
type BannerCreationFormType = z.infer<typeof BannerCreationFormSchema>;

const months = ["1 month", "3 months", "6 months", "12 months"];

const BannerManagement = () => {
  const [isDeleteBannerAlertDialogOpen, setIsDeleteBannerAletDialogOpen] =
    useState(false);
  const [isInsufficientCreditDialogOpen, setIsInsufficientCreditDialogOpen] =
    useState(false);
  const [remainingCredits, setRemainingCredits] = useState(0);
  const [prevShow, setPrevShow] = useState(false);
  const [prevValidFrom, setPrevValidFrom] = useState("");
  const [prevBannerImage, setPrevBannerImage] = useState("");
  const [getBannerID, setBannerID] = useState(0);
  const [getnoMonths, setnoMonths] = useState(0);
  const [getStartdate, setStartdate] = useState("");
  const [getExpiry, setExpiry] = useState("");
  const [highlightDates, sethighlightDates] = useState<HighlightDate[]>([]);
  const calendarRef = useRef(null);
  const [IsShowBannerForm, setIsShowBannerForm] = useState(false);
  const [bannerImage, setbannerImage] = useState<string | null>(null);
  const [bannerList, setbannerList] = useState<BannerList[]>([]);
  const [bannerDetails, setbannerDetails] = useState<object>({});
  const [btnPrevIsDisable, setBtnPrevIsDisable] = useState(true);
  const [btnSaveDisabled, setBtnSaveDisabled] = useState(false);

  const [isSuccessViewDialog, setIsSuccessViewDialog] = useState(false);
  const [triggerConfetti, setTriggerConfetti] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);

  const [action, setAction] = useState<"Create" | "Repost" | "Edit">("Create");
  const [isTermsAndCondition, setisTermsAndCondition] =
    useState<boolean>(false);

  const [isTermsAndConditionsOpen, setisTermsAndConditionsOpen] =
    useState<boolean>(false);
  const [getEdit_Image, setEdit_Image] = useState("");
  const [getEdit_Expiry, setEdit_Expiry] = useState("");
  const [getEdit_ViewCount, setEdit_ViewCount] = useState("");
  const [getEdit_MonthNo, setEdit_MonthNo] = useState("");
  const [getEdit_StartDate, setEdit_StartDate] = useState("");
  const [totalPages, settotalPages] = useState<number>(0);
  const [getEdit_BannerName, setEdit_BannerName] = useState("");
  const [validFrom, setValidFrom] = useState<string>("");
  const defaultQueryParamsBanner: QueryParams = {
    page: 1,
    pageSize: 8,
    searchTerm: "",
    sortBy: "createdAt",
    sortOrder: "desc",
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: true,
  };
  const [queryParamsBanner, setQueryParamsBanner] = useState<QueryParams>(
    defaultQueryParamsBanner
  );

  const [isOpenPreview, setisOpenPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  });
  const [getAQouteFormDialog, setGetAQouteFormDialog] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const calendarBanner = useQuery({
    queryKey: [
      "bannerSlots",
      currentMonth.getUTCFullYear(),
      currentMonth.getUTCMonth(),
    ],
    queryFn: async () => {
      const year = currentMonth.getUTCFullYear().toString();
      const month = (currentMonth.getUTCMonth() + 1).toString();
      return await getBannerCalendarDate(year, month);
    },
    enabled: false,
  });

  useEffect(() => {
    calendarBanner.refetch();
  }, [currentMonth]);

  // const muGetCalendarAvailList = useMutation({
  //   mutationFn: getCalendarDate,
  //   onSuccess: (d) => {
  //     sethighlightDates(d.data);
  //   },
  //   onError: (error: object) => {},
  // });
  // useEffect(() => {
  //   if (IsShowBannerForm) {
  //     muGetCalendarAvailList.mutate();
  //   }
  // }, [IsShowBannerForm]);
  useEffect(() => {
    if (getnoMonths > 0 && getStartdate) {
      addMonth(getnoMonths, getStartdate);
    }
  }, [getnoMonths, getStartdate]);

  const form = useForm<BannerCreationFormType>({
    resolver: zodResolver(BannerCreationFormSchema),
    defaultValues: {
      action: "Create",
      BannerFilePath: undefined,
      selectedStartDate: undefined,
      bannerName: "",
      noMonths: undefined,
    },
  });
  const truncateText = (text: string = "", maxLength = 90) => {
    if (text.length > maxLength) {
      return text.substring(0, maxLength) + "...";
    }
    return text;
  };
  const onClearForm = () => {
    setIsAgreed(false);
    form.reset({
      noMonths: undefined,
      selectedStartDate: null,
      bannerName: "",
      BannerFilePath: undefined,
      action: "Create",
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setIsDeleteBannerAletDialogOpen(false);
    // setBannerID(0);
    // setbannerImage("");
    setbannerImage(null);
    setisOpenPreview(false);
    form.setValue("selectedStartDate", null);
    //fileInputRef.current != null ? (fileInputRef.current.value = "") : null;
  };

  const handleEditPost = (banner: BannerList) => {
    onClearForm();
    form.setValue("action", "Edit");
    setbannerImage(banner.filePath);
    form.setValue("bannerName", banner.bannerName);
    setIsShowBannerForm(true);
    setIsAgreed(true);
  };

  const handleRepostBanner = (banner: BannerList) => {
    onClearForm();
    form.setValue("action", "Repost");
    form.setValue("bannerName", banner.bannerName);
    setbannerImage(banner.filePath);
    setBannerID(Number(banner.id));
    setIsShowBannerForm(true);
    setIsAgreed(true);
    setAction("Repost");
  };
  const addMonth = (monthNo: number, selectedDate: string) => {
    setExpiry(moment(selectedDate).add(monthNo, "months").format("YYYY-MM-DD"));
  };
  const addMonthRows = (monthNo: number, selectedDate: string) => {
    return moment(selectedDate).add(monthNo, "months").format("YYYY-MM-DD");
  };
  const handleDialog = (stat: boolean) => {
    setGetAQouteFormDialog(stat);
  };
  const detailsActionViewState = () => {
    /*SUSPENDED*/
    if (bannerDetails?.isSuspended) {
      return (
        <div className="flex gap-2 py-2 justify-end">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  onClearForm();
                  setIsShowBannerForm(true);
                  setIsAgreed(false);
                  handleEditPost(bannerDetails);
                }}
                variant="outline"
              >
                <SquarePen className="cursor-pointer" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Edit</p>
            </TooltipContent>
          </Tooltip>

          {/* Delete Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button onClick={handleDelete} variant="destructive">
                <Trash2 className="cursor-pointer text-white" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Delete banner</p>
            </TooltipContent>
          </Tooltip>
        </div>
      );
    } else if (bannerDetails.isExpired == 1) {
      return (
        <div className="flex gap-2 py-2 justify-end">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                className="bg-lime-700 text-white"
                onClick={() => {
                  handleRepostBanner(bannerDetails);
                }}
              >
                <RefreshCcw className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Repost Banner Ad</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="destructive"
                onClick={() => setIsDeleteBannerAletDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Delete banner</p>
            </TooltipContent>
          </Tooltip>
        </div>
      );
    } else if (bannerDetails.isExpired != 1 && !bannerDetails.isSuspended) {
      return (
        <div className="flex gap-2 py-2 justify-end">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="destructive"
                onClick={() => setIsDeleteBannerAletDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Delete banner</p>
            </TooltipContent>
          </Tooltip>
        </div>
      );
    }
  };
  // useEffect(() => {
  //   if (date && monthsNo) {
  //     form.setValue("valid_from", populateDate(date));
  //     form.setValue("noMonths", monthsNo);
  //   } else if (getBannerID > 0) {
  //     if (isDeleteBannerAlertDialogOpen == false) {
  //       form.setValue("valid_from", populateDate(date));
  //       form.setValue("noMonths", monthsNo);
  //       form.setValue("id", getBannerID);
  //     }
  //   }
  // }, [date, monthsNo, getBannerID]);

  const backBannerList = async () => {
    onClearForm();
    setIsShowBannerForm(false);
    await refetchBannerList();
  };
  const updateMessage = async (d: number) => {
    setbannerList((prev) => prev.filter((item) => item.id !== d));
    //await refetchBannerList();
  };
  const {
    data: _bannerList,
    isLoading,
    error,
    refetch: refetchBannerList,
  } = useQuery({
    queryFn: () => getBannerList(queryParamsBanner),
    queryKey: ["banners", queryParamsBanner],
  });
  // const bannerDetails = useQuery({
  //   queryFn: () => getBannerDetails(bannerId),
  //   queryKey: ["bannerDetails", bannerId],
  //   enabled: !!bannerId,
  // });
  const handlePageChange = (page: number) => {
    setQueryParamsBanner((prev) => ({
      ...prev,
      page: page,
    }));

    // updates state
  };

  useEffect(() => {
    if (_bannerList) {
      if (_bannerList.items.length > 0) {
        setbannerList(_bannerList.items);
      }
      if (totalPages != _bannerList.totalPages) {
        settotalPages(_bannerList.totalPages);
      }
    }
  }, [_bannerList, totalPages]);
  console.log(bannerList);
  useEffect(() => {
    if (bannerList.length > 0) {
      const dtBan = bannerList[0];
      console.log(dtBan);
      setBannerID(Number(dtBan.id));
      setbannerDetails(dtBan);
      setEdit_Image(dtBan.filePath);
      setEdit_Expiry(
        moment(
          addMonthRows(parseInt(dtBan.period_no), dtBan.valid_from)
        ).format("MMM D, YYYY")
      );
      setEdit_ViewCount(String(dtBan.view_count));
      setEdit_MonthNo(String(dtBan.period_no));
      setEdit_StartDate(moment(dtBan.valid_from).format("MMM D, YYYY"));
      setEdit_BannerName(String(dtBan.bannerName));
      setIsDeleteBannerAletDialogOpen(false);
    } else {
      setBannerID(0);
      setEdit_Image("");
      setEdit_Expiry("");
      setEdit_BannerName("");
      setEdit_ViewCount("");
      setEdit_MonthNo("");
      setEdit_StartDate("");
      setIsDeleteBannerAletDialogOpen(false);
    }
  }, [bannerList]);

  // const bookingData = {
  //   "2025-10-10": 3,
  //   "2025-10-11": 7,
  //   "2025-10-12": 1,
  // };

  const dateTemplate = (date: CalendarDateTemplateEvent) => {
    // Format date key like YYYY-MM-DD
    const dateKey = `${date.year}-${String(date.month + 1).padStart(
      2,
      "0"
    )}-${String(date.day).padStart(2, "0")}`;

    // Get current booking count from API
    const bookedCount =
      calendarBanner.data.data?.find((d) => d.date === dateKey)?.count ?? 0;

    const maxSlots = 10;
    const remainingSlots = Math.max(maxSlots - bookedCount, 0);
    const isFull = remainingSlots === 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const cellDate = new Date(date.year, date.month, date.day);
    const isPast = cellDate < today;

    // Style presets
    const _available = {
      color: "#2C861D",
      bgcolor: "#E6F2E6",
    };
    const _full = {
      color: "#F80114",
      bgcolor: "#FEF1F1",
    };

    // Handle date click
    const selectDate = (e) => {
      if (isFull || isPast) {
        toast.warning(
          isPast
            ? "You cannot select a past date."
            : "This date has no available slots."
        );
        e.stopPropagation();
        e.preventDefault();
      }
    };

    return (
      <div
        onClick={selectDate}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          borderRadius: "50%",
          backgroundColor: isFull ? _full.bgcolor : _available.bgcolor,
          textDecoration: isPast ? "line-through" : "none",
          color: isFull || isPast ? _full.color : _available.color,
          pointerEvents: isPast ? "none" : "auto",
          opacity: isPast ? 0.5 : 1,
          cursor: isPast ? "not-allowed" : "pointer",
        }}
      >
        <span>{date.day}</span>

        {/* Show remaining slots */}
        <small
          style={{
            fontSize: "10px",
            backgroundColor: isFull ? "#ef4444" : "#1976d2",
            color: "#fff",
            borderRadius: "8px",
            padding: "0px 4px",
            marginTop: "2px",
          }}
        >
          {/* {remainingSlots}/{maxSlots} */}
          {/* {maxSlots} */}
          {remainingSlots}
        </small>
      </div>
    );
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      //setBtnPrevIsDisable(true);
      setBtnPrevIsDisable(true);
      toast.error("Invalid file type: Only .jpeg, .jpg, or .png allowed");
      return;
    }
    //setPreview(URL.createObjectURL(file));
    form.setValue("BannerFilePath", file);
    // setBtnPrevIsDisable(false);
    const reader = new FileReader();
    reader.onloadend = () => {
      setbannerImage(reader.result as string);
    };
    reader.readAsDataURL(file);

    // form.setValue("valid_from", populateDate(date));
    // form.setValue("noMonths", monthsNo);
    // form.setValue("id", getBannerID);
  };
  const queryClient = useQueryClient();
  const onSubmit = (data: BannerCreationFormType) => {
    // For handling action or edit request
    setBtnSaveDisabled(true);

    if (
      form.getValues("action") == "Create" ||
      form.getValues("action") == "Repost"
    ) {
      const isInvalid = highlightDates.filter(
        (c) =>
          format1(c.year, c.month, c.day) ===
          format1(
            data.selectedStartDate ? data.selectedStartDate.getFullYear() : 0,
            data.selectedStartDate ? data.selectedStartDate.getMonth() : 0,
            data.selectedStartDate ? data.selectedStartDate.getDate() : 0
          )
      );
      if (isInvalid.length > 0) {
        toast.error("Invalid selected date");
        return;
      }
    }
    if (form.getValues("action") == "Create") {
      if (data && data.BannerFilePath) {
        const newBannerModel: ICreateBannerRequest = {
          bannerFilePath: data.BannerFilePath,
          noOfMonths: data.noMonths!,
          bannerName: data.bannerName ?? "",
          validFrom: data.selectedStartDate!,
        };

        createBannerMutation.mutate(newBannerModel);
      }
      return;
    } else if (form.getValues("action") == "Edit") {
      if (data && data.BannerFilePath && getBannerID != 0) {
        const newBannerModel: IEditBannerRequest = {
          bannerFilePath: data.BannerFilePath,
          bannerName: data.bannerName ?? "",
          bannerId: getBannerID,
        };
        editBannerMutation.mutate(newBannerModel);
      }
      return;
    } else if (form.getValues("action") == "Repost") {
      if (data && getBannerID != 0) {
        const newBannerModel: IRepostBannerRequest = {
          bannerId: getBannerID,
          noOfMonths: data.noMonths!,
          bannerName: data.bannerName ?? "",
          validFrom: data.selectedStartDate!,
        };
        repostBannerMutation.mutate(newBannerModel);
      }
      return;
    }
  };
  const showSuccess = () => {
    setTriggerConfetti(false);
    setTimeout(() => {
      setIsSuccessViewDialog(true);
      setTriggerConfetti(true);
    }, 10);
  };
  const navigate = useNavigate();
  const createBannerMutation = useMutation({
    onMutate: () => {
      toast.loading("Creating banner, please wait...", { id: "posting" });
    },
    mutationFn: saveBanner,
    onSuccess: async (responseData) => {
      setValidFrom(responseData.data.valid_from);
      toast.dismiss("posting");
      showSuccess();
      backBannerList();
      await refetchCreditCount();
      await calendarBanner.refetch();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      // let msgErr =
      //   "An error occured while processing your request. Please refresh the page and try again.";
      // if (error.status == 401) {
      //   msgErr = error.response.data;
      // }
      toast.dismiss("posting");
      if (error.status == 400) {
        toast.warning(error?.response?.data?.message ?? "An error occurred");
      } else if (error.status == 404) {
        toast.warning("Not found");
      } else if (error.status == 500) {
        toast.error(error?.response?.data?.message ?? "An error occurred");
      }
      setBtnSaveDisabled(false);
      //toast.error(error.message);
    },
  });

  const repostBannerMutation = useMutation({
    onMutate: () => {
      toast.loading("Reposting banner ad, Please wait...", { id: "repost" });
    },
    mutationFn: repostBanner,
    onSuccess: async (responseData) => {
      toast.dismiss("repost");
      if (form.getValues("action") == "Create") {
        showSuccess();
        calendarBanner.refetch();
      } else {
        toast.success(responseData.message);
        form.reset();
        await refetchBannerList();
        setIsShowBannerForm(false);

        onClearForm();
        setIsShowBannerForm(false);
        setPrevShow(true);
        setbannerImage("");
        setBannerID(0);
      }

      // toast.success(responseData.message);
      // form.reset();
      // await refetchBannerList();
      // setIsShowBannerForm(false);

      // if (d.data.success) {
      //   setIsShowBannerForm(false);
      //   setBannerID(0);
      //   setmonthsNo(0);
      //   setDate([]);
      //   setbannerImage("");
      //   queryClient.invalidateQueries({ queryKey: ["banners"] });
      //   queryClient.refetchQueries({ queryKey: ["banners"] });
      // } else {
      //   toast.error(d.data.msg);
      // }
    },
    onError: (error: AxiosError<{ message: string }>) => {
      // let msgErr =
      //   "An error occured while processing your request. Please refresh the page and try again.";
      // if (error.status == 401) {
      //   msgErr = error.response.data;
      // }
      //toast.error(error.message);
      toast.dismiss("repost");
      if (error.status == 400) {
        toast.warning(error?.response?.data?.message ?? "An error occurred");
      } else if (error.status == 404) {
        toast.warning("Not found");
      } else if (error.status == 500) {
        toast.error(error?.response?.data?.message ?? "An error occurred");
      }
      setBtnSaveDisabled(false);
    },
  });

  const editBannerMutation = useMutation({
    onMutate: () => {
      toast.loading("Updating banner ad, please wait...", { id: "update" });
    },
    mutationFn: editBanner,
    onSuccess: async (responseData) => {
      toast.dismiss("update");
      if (form.getValues("action") == "Create") {
        showSuccess();
      } else {
        toast.success(responseData.message);
        form.reset();
        await refetchBannerList();
        setIsShowBannerForm(false);

        onClearForm();
        setIsShowBannerForm(false);
        setPrevShow(true);
        setbannerImage("");
        setBannerID(0);
      }
      // if (d.data.success) {
      //   setIsShowBannerForm(false);
      //   setBannerID(0);
      //   setmonthsNo(0);
      //   setDate([]);
      //   setbannerImage("");
      //   queryClient.invalidateQueries({ queryKey: ["banners"] });
      //   queryClient.refetchQueries({ queryKey: ["banners"] });
      // } else {
      //   toast.error(d.data.msg);
      // }
    },
    onError: (error: AxiosError<{ message: string }>) => {
      // let msgErr =
      //   "An error occured while processing your request. Please refresh the page and try again.";
      // if (error.status == 401) {
      //   msgErr = error.response.data;
      // }
      toast.dismiss("update");
      toast.error(error.message);
      setBtnSaveDisabled(false);
    },
  });

  const deleteBannerMutation = useMutation({
    onMutate: (id: string) => {
      toast.loading("Deleting banner, please wait...", {
        id: `deleting-${id}`,
      });
    },
    mutationFn: async (id: string) => {
      return await deleteBanner(id);
    },
    onSuccess: (responseData, id: string) => {
      setIsDeleteBannerAletDialogOpen(false);
      queryClient.invalidateQueries({
        queryKey: [
          "banners",
          currentMonth.getUTCFullYear(),
          currentMonth.getUTCMonth(),
        ],
      });
      queryClient.refetchQueries({
        queryKey: [
          "banners",
          currentMonth.getUTCFullYear(),
          currentMonth.getUTCMonth(),
        ],
      });

      toast.dismiss(`deleting-${id}`);
      toast.success(responseData.message);
    },
    onError: (error: AxiosError<{ message: string }>, id: string) => {
      setIsDeleteBannerAletDialogOpen(false);
      toast.dismiss(`deleting-${id}`);
      toast.error(error.message);
    },
  });

  const { data: bannerCreditCount, refetch: refetchCreditCount } = useQuery({
    queryFn: async () => {
      const response = await getBannerAdCredits();
      return response.creditCount;
    },
    queryKey: ["remainingCredits"],
    refetchOnWindowFocus: true,
    enabled: true,
  });

  useEffect(() => {
    if (bannerCreditCount) {
      setRemainingCredits(bannerCreditCount.result);
    }
  }, [bannerCreditCount]);

  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);

  const getFormTitleText = () => {
    if (form.watch("action") == "Create") {
      return "Post New Banner";
    }

    if (form.watch("action") == "Edit") {
      return "Edit Banner";
    }

    if (form.watch("action") == "Repost") {
      return "Repost Banner";
    }
  };

  const isSaveButtonDisabled = (
    selectedAction: "Create" | "Edit" | "Repost"
  ) => {
    if (btnSaveDisabled) {
      return true;
    } else {
      if (isAgreed) {
        if (selectedAction === "Create") {
          return (
            form.watch("BannerFilePath") == undefined ||
            form.watch("noMonths") == undefined ||
            form.watch("selectedStartDate") == undefined
          );
        } else if (selectedAction === "Edit") {
          return form.watch("BannerFilePath") == undefined;
        } else if (selectedAction === "Repost") {
          return (
            form.watch("noMonths") == undefined ||
            form.watch("selectedStartDate") == undefined
          );
        }
      } else {
        return true;
      }
    }
  };

  const getBannerStatusDisplay = (banner: BannerList) => {
    if (banner.isExpired == 1) {
      return (
        <span className="bg-gray-100 text-gray-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-gray-700 dark:text-gray-300">
          Expired
        </span>
      );
    } else if (banner.isSuspended) {
      return (
        <span className="bg-red-100 text-red-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-red-900 dark:text-red-300">
          Suspended
        </span>
      );
    } else if (moment().isBetween(banner.valid_from, banner.valid_to)) {
      return (
        <span className="bg-green-100 text-green-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-green-900 dark:text-green-300 pt-1">
          Active
        </span>
      );
    } else if (moment().isBefore(banner.valid_from)) {
      return (
        <span className="bg-blue-100 text-blue-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-green-900 dark:text-green-300 pt-1">
          Scheduled
        </span>
      );
    }
    // } else if (banner.isExpired != 1 && !banner.isSuspended) {
    //   return (
    //     <span className="bg-green-100 text-green-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-green-900 dark:text-green-300 pt-1">
    //       Active
    //     </span>
    //   );
    // }
  };

  const selectedItems = (banner: BannerList) => {
    //console.log(banner);
    setbannerDetails(banner);
    setBannerID(banner.id);
    setEdit_Image(banner.filePath);
    setEdit_Expiry(
      moment(
        addMonthRows(parseInt(banner.period_no), banner.valid_from)
      ).format("MMMM D, YYYY")
    );
    setEdit_ViewCount(String(banner.view_count));
    setEdit_MonthNo(String(banner.period_no));
    setEdit_StartDate(moment(banner.valid_from).format("MMMM D, YYYY"));
  };

  // const getBannerStatusDisplay = (banner: BannerList) => {

  //   if (banner.isExpired != 1 && !banner.isSuspended) {
  //     return (
  //       <CardDescription className="text-lg font-bold text-lime-600">
  //         Active
  //       </CardDescription>
  //     );
  //   }

  //   if (banner.isSuspended) {
  //     return (
  //       <CardDescription className="text-lg font-bold text-muted-foreground">
  //         Suspended
  //       </CardDescription>
  //     );
  //   }

  //   if (banner.isExpired) {
  //     return (
  //       <CardDescription className="text-lg font-bold text-muted-foreground">
  //         Expired
  //       </CardDescription>
  //     );
  //   }
  // };

  useReactQuerySubscription<BannerList>({
    methodName: "ReceiveUpdatedBanner",
    stateUpdate: (res) => {
      setbannerList((prevItems) => {
        let updated = [...prevItems];
        if (res.eventResponseType === "UPDATE") {
          console.log("RES:", res);
          console.log("PrevItems:", updated);
          //const isExists = updated.find((item) => item.id === res.bannerId);
          const exists = updated.some((item) => item.id === res.bannerId);
          if (exists) {
            updated = updated.map((item) =>
              item.id === res.bannerId
                ? { ...item, isSuspended: res.isSuspended }
                : item
            );
          } else {
            updated = [res, ...updated];
          }
        }
        if (res.eventResponseType === "DELETE") {
          updated = updated.filter((item) => item.id !== res.bannerId);
        }
        return updated;
      });
    },
  });

  const handleDelete = async () => {
    setIsDeleteBannerAletDialogOpen(false);
    deleteBannerMutation.mutate(getBannerID.toString());
  };

  return (
    <section className="px-7 py-4">
      {IsShowBannerForm && (
        <div className="h-full flex items-center justify-center w-[100%] mp-[37px] mt-[37px]">
          <div className="h-[500px] mr-[17px]">
            <div className="grid gap-4">
              <div className="grid gap-2 text-center">
                <h1 className="text-xl font-semibold text-green-500">
                  {getFormTitleText()}
                </h1>
              </div>
              <div className=" gap-2 w-full flex items-center justify-center">
                <div className="flex justify-center border border-border">
                  {bannerImage && bannerImage.length != 0 ? (
                    <img
                      className="p-3 h-[500px] w-[425px]"
                      src={bannerImage ?? undefined}
                      loading="lazy"
                    ></img>
                  ) : (
                    <div className="p-3 border border-border h-[500px] w-[425px]"></div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="h-[500px] w-[425px]">
            <div className="grid gap-2 text-center">
              <div className="flex justify-end">
                <X
                  className="cursor-pointer"
                  onClick={() => {
                    backBannerList();
                  }}
                />
              </div>
              <p className="text-green-500">
                You have{" "}
                <span className="text-green-500 font-semibold">
                  {remainingCredits} banner credits
                </span>{" "}
                left.
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4 mt-4 text-foreground"
              >
                <div className="grid gap-2">
                  <Label>Banner Name: </Label>
                  <div className="card flex justify-content-center w-full">
                    <Controller
                      name="bannerName"
                      control={form.control}
                      render={({ field }) => (
                        <Input
                          id="name"
                          value={field.value}
                          type="text"
                          onChange={field.onChange}
                        ></Input>
                      )}
                    />
                  </div>
                </div>
                {/* render only if will create or repost a banner */}
                {(form.watch("action") == "Create" ||
                  form.watch("action") == "Repost") && (
                  <div className="grid gap-2">
                    <Label>Select Month Validity: </Label>
                    <div className="card flex justify-content-center w-full">
                      <Controller
                        name="noMonths"
                        control={form.control}
                        render={({ field }) => (
                          <Select
                            value={
                              form.watch("noMonths") != undefined
                                ? form.watch("noMonths").toString()
                                : ""
                            }
                            onValueChange={(val) => {
                              form.setValue("noMonths", Number(val));
                              setnoMonths(Number(val));
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select month validity" />
                            </SelectTrigger>

                            <SelectContent>
                              <SelectItem value="1">1 month</SelectItem>
                              <SelectItem value="3">3 months</SelectItem>
                              <SelectItem value="6">6 months</SelectItem>
                              <SelectItem value="12">12 months</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>
                )}

                {/* Render only when action is to create or repost a banner */}
                {(form.watch("action") === "Create" ||
                  form.watch("action") === "Repost") && (
                  <div className="grid gap-2">
                    <Label>Select Start Date:</Label>

                    <div className="card flex justify-content-center w-full relative">
                      {/* Show loading overlay while fetching */}
                      {calendarBanner.isLoading && (
                        <div className="absolute inset-0 bg-white/60 flex items-center justify-center rounded-lg z-10">
                          <span className="text-gray-600 text-sm font-medium">
                            Loading calendar...
                          </span>
                        </div>
                      )}

                      <Controller
                        name="selectedStartDate"
                        control={form.control}
                        render={({ field }) => (
                          <Calendar
                            value={form.watch("selectedStartDate")}
                            onChange={async (e) => {
                              setIsClicked(true);
                              const selectedDate = e.value as Date;
                              selectedDate.setHours(0, 0, 0, 0);

                              const today = new Date();
                              today.setHours(0, 0, 0, 0);

                              setStartdate(
                                format1(
                                  selectedDate.getFullYear(),
                                  selectedDate.getMonth(),
                                  selectedDate.getDate(),
                                  1
                                )
                              );

                              if (selectedDate < today) {
                                e.stopPropagation();
                                e.preventDefault();
                                toast.error("Invalid selected date");
                                await form.setValue(
                                  "selectedStartDate",
                                  undefined
                                );
                              } else {
                                e.value &&
                                  (await form.setValue(
                                    "selectedStartDate",
                                    e.value
                                  ));
                              }
                            }}
                            dateFormat="yy-mm-dd"
                            dateTemplate={dateTemplate}
                            monthNavigator
                            yearNavigator
                            yearRange="2020:2099"
                            panelClassName="custom-calendar-header"
                            style={{
                              borderRadius: "8px",
                              border: "1px solid #9ca3af",
                              padding: "5px 15px",
                              fontSize: "16px",
                            }}
                            minDate={todayMidnight}
                            showIcon
                          />
                        )}
                      />
                    </div>

                    <Label>End Date:</Label>
                    <div className="card flex justify-content-center w-full">
                      <Input value={getExpiry} type="text" disabled />
                    </div>
                  </div>
                )}

                {form.watch("action") != "Repost" && (
                  <div className="grid gap-2">
                    <Controller
                      name="BannerFilePath"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex flex-col">
                            <Label
                              htmlFor="subject"
                              className="text-sm font-medium text-muted-foreground "
                            >
                              Banner:
                            </Label>
                            <Input
                              id="picture"
                              type="file"
                              ref={fileInputRef}
                              onChange={(e) => {
                                const file = e.target.files
                                  ? e.target.files[0]
                                  : undefined;
                                (file as any).fileType = ".jpg";
                                handleFileChange(file);
                              }}
                            />
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                )}
                <div
                  className={`pl-6 pr-3 text-sm space-y-2 ${
                    form.watch("action") == "Create" ? "" : "hidden"
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    <input
                      type="checkbox"
                      className="mt-1 accent-blue-700"
                      disabled={!isAgreed}
                      checked={isAgreed}
                      onChange={(e) => {
                        setIsAgreed(e.target.checked);
                      }}
                      required
                    />
                    <div>
                      <div>
                        By posting this banner ad, you are confirming that you
                        have read, understood, and agreed to{" "}
                        <button
                          className="text-blue-700 underline cursor-pointer"
                          translate="no"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setisTermsAndConditionsOpen(true);
                          }}
                        >
                          Terms & Conditions
                        </button>{" "}
                        in posting banner advertisement.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid gap-2">
                  <div className="flex justify-between space-x-2 mt-4">
                    <div className="w-[50%]">
                      <Button
                        disabled={isSaveButtonDisabled(form.watch("action"))}
                        onClick={(e) => {
                          if (getnoMonths > remainingCredits) {
                            e.preventDefault();
                            setIsInsufficientCreditDialogOpen(true);
                          }
                        }}
                        className="w-[100%]"
                        type="submit"
                      >
                        Post
                      </Button>
                    </div>
                    <div className="w-[50%] flex justify-end">
                      <Button
                        variant="ghost"
                        onClick={(e) => {
                          e.preventDefault();
                          onClearForm();
                        }}
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
            </Form>
          </div>
        </div>
      )}
      <div className={`${IsShowBannerForm ? "hidden" : ""}`}>
        <div
          className="flex justify-between
              "
        >
          <div>
            <h2 className="text-xl font-semibold ">My Banners</h2>
            <p className="text-muted-foreground text-lg ">
              You have{" "}
              <span className="font-bold text-black">{remainingCredits}</span>{" "}
              Banner Ad Credits remaining
            </p>
          </div>
          <Button
            onClick={() => {
              // if (remainingCredits > 0) {
              if (remainingCredits > 0) {
                onClearForm();
                setIsShowBannerForm(true);
                setIsAgreed(false);
                form.setValue("action", "Create");
                setBtnSaveDisabled(false);
                calendarBanner.refetch();
              } else {
                ``;
                setIsInsufficientCreditDialogOpen(true);
              }
            }}
            //no limit banner posting
            // disabled={bannerList.length >= bannerPostMAX}
          >
            Post new Banner
          </Button>
        </div>
        <div className="flex flex-col md:flex-row justify-between border-border mt-4">
          <div className="flex justify-between w-[100%]">
            <div className="w-full">
              {isLoading ? (
                <div className="grid grid-cols-4 grid-rows-2 gap-y-2 gap-x-2 w-[55vw] h-[74vh] animate-pulse">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className="border-2 p-3 flex flex-col rounded-md"
                    >
                      {/* Thumbnail Skeleton */}
                      <div className="w-full h-full flex items-center justify-center overflow-hidden">
                        <Skeleton className="w-full h-[180px] rounded-md bg-slate-300" />
                      </div>

                      {/* Text Skeletons */}
                      <div className="mt-4 space-y-2">
                        <Skeleton className="h-4 w-3/4 mx-auto bg-slate-300" />
                        <div className="grid grid-cols-2 items-center mt-3">
                          <Skeleton className="h-3 w-2/3 bg-slate-400" />
                          <Skeleton className="h-3 w-1/3 ml-auto bg-slate-400" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-4 grid-rows-2 gap-y-2 gap-x-2 w-[55vw] h-[74vh]">
                  {bannerList.length > 0 ? (
                    bannerList.slice(0, 8).map((banner, index) => (
                      <div
                        key={index}
                        className="border-2 p-3 cursor-pointer flex flex-col 
              hover:border-lime-400 
              hover:shadow-lg hover:shadow-lime-100"
                        onClick={() => selectedItems(banner)}
                      >
                        <div className="w-[230px] h-[250px] flex items-center justify-center overflow-hidden">
                          <img
                            src={banner.filePath ?? ""}
                            className="max-w-full max-h-full object-contain shadow-md"
                          />
                        </div>

                        <CardDescription className="mt-2">
                          <h5 className="text-sm text-center font-semibold tracking-tight text-gray-900 dark:text-white">
                            {truncateText(banner.bannerName, 18)}
                          </h5>
                          <div className="grid grid-cols-2 items-center mb-2">
                            <div>
                              Views:{" "}
                              <span className="font-normal">
                                {banner.view_count}
                              </span>
                            </div>
                            <div className="flex justify-end">
                              {getBannerStatusDisplay(banner)}
                            </div>
                          </div>
                        </CardDescription>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-4 row-span-2 flex flex-col items-center justify-center h-full text-center p-8">
                      <h2 className="text-xl font-semibold text-gray-700">
                        No Banners Available
                      </h2>
                      <p className="text-gray-500 mt-2 mb-6">
                        You haven’t posted any banners yet. Start by creating
                        one today!
                      </p>
                      <Button
                        className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-3 rounded-lg shadow-md transition"
                        onClick={() => {
                          if (remainingCredits > 0) {
                            onClearForm();
                            form.setValue("action", "Create");
                            setIsShowBannerForm(true);
                          } else {
                            setIsInsufficientCreditDialogOpen(true);
                          }
                          setBtnSaveDisabled(false);
                        }}
                      >
                        {remainingCredits === 0
                          ? "Buy Banner Ad Credits"
                          : "Post New Banner Ad"}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Pagination */}
              <div className="mt-6">
                {bannerList.length > 0 && (
                  <PaginationClient
                    data={_bannerList}
                    totalPage={totalPages == 0 ? undefined : totalPages}
                    onPageChange={handlePageChange}
                  />
                )}
              </div>
            </div>

            <div className="py-6 px-3 border border-gray-200 pt-0">
              <div className="w-[500px]">
                <div className="bg-white shadow-xl rounded-lg overflow-hidden border-gray-20 border border-t-0 rounded-t-none">
                  <div className="bg-cover bg-center mt-2">
                    <img
                      src={getEdit_Image}
                      className="mx-auto rounded bg-black w-[360px] h-[480px]"
                    />
                  </div>
                  <div className="p-4">
                    <p className="uppercase tracking-wide text-sm font-bold text-gray-700">
                      Banner name
                    </p>
                    <p className="text-3xl text-gray-900 break-words">
                      {/* {truncateText(getEdit_BannerName, 30)} */}
                      {truncateText(bannerDetails?.bannerName)}
                    </p>
                  </div>
                  <div className="flex p-4 border-t border-gray-300 text-gray-700 text-[12px]">
                    <div className="flex-1 inline-flex items-center">
                      <p>
                        <span className="text-gray-900 font-bold">
                          Status :{" "}
                        </span>{" "}
                        {getBannerStatusDisplay(bannerDetails)}
                      </p>
                    </div>
                    <div className="flex-1 inline-flex items-center">
                      <p>
                        <span className="text-gray-900 font-bold">
                          Duration :
                        </span>{" "}
                        {getEdit_MonthNo}
                        {parseInt(getEdit_MonthNo) > 1 ? " Months" : " Month"}
                      </p>
                    </div>
                  </div>
                  <div className="flex p-4 border-t border-gray-300 text-gray-700 text-[12px]">
                    <div className="flex-1 inline-flex items-center">
                      <p>
                        <span className="text-gray-900 font-bold">
                          Start date :
                        </span>{" "}
                        {getEdit_StartDate}
                      </p>
                    </div>
                    <div className="flex-1 inline-flex items-center">
                      <p>
                        <span className="text-gray-900 font-bold">
                          Expiry date :
                        </span>{" "}
                        {getEdit_Expiry}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 border-t border-gray-300 bg-gray-100">
                    {detailsActionViewState()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Suspense fallback={null}>
        {isDeleteBannerAlertDialogOpen && (
          <DeleteConfirmationDialog
            open={isDeleteBannerAlertDialogOpen}
            title="Confirm Banner Deletion"
            description="Deleting this banner cannot be undone. Your advertisement and
            reservation schedule will be permanently removed."
            onCancel={() => setIsDeleteBannerAletDialogOpen(false)}
            onConfirm={handleDelete}
          />
        )}
      </Suspense>
      {moment().isAfter(validFrom) && (
        <SuccesView
          triggerConfetti={triggerConfetti}
          isOpen={isSuccessViewDialog}
          onOpenChange={(open) => {
            setIsSuccessViewDialog(open);
            refetchCreditCount();
          }}
          setTriggerConfetti={setTriggerConfetti}
        />
      )}

      {isInsufficientCreditDialogOpen && (
        <InsufficientCreditDialog
          isOpen={isInsufficientCreditDialogOpen}
          onOpenChange={(open) => {
            setIsInsufficientCreditDialogOpen(open);
          }}
          getAQouteFormDialog={(open) => {
            setGetAQouteFormDialog(open);
          }}
        />
      )}

      {isTermsAndConditionsOpen && (
        <TermsAndConditionDialog
          isOpen={isTermsAndConditionsOpen}
          onOpenChange={setisTermsAndConditionsOpen}
          moduleName="Banner Ads"
          isAgreed={setIsAgreed}
        />
      )}
    </section>
  );
};
export default BannerManagement;
