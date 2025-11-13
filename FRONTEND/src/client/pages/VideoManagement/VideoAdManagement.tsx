/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
		 100-00-01   1     2025.06.11     OFFSHORE-ARMAND
*******************************************************************************/
import React, { useState, useRef, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { SquarePen, X, Trash2, RefreshCcw, Eye } from "lucide-react";
import { Label } from "@/components/ui/label";
import moment from "moment";
import { toast } from "sonner";
import { useMutation, useQuery } from "@tanstack/react-query";
import { IVideoAdsResponse } from "@/models/clientModels/VideoManagement/IVideoAdsResponse";
import { Input } from "@/components/ui/input";
import VideoAdGuide from "./components/VideoAdGuide";
import VideoAdPreview from "./components/VideoAdPreview";
import { Calendar, CalendarDateTemplateEvent } from "primereact/calendar";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import DeleteVideoAdAlertDialog from "./components/DeleteVideoAdAlertDialog";
import { _clientVideoAdService } from "@/services/client/VideoAdService";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getCalendarDate } from "@/services/client/Banner/ServicesBanner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ICreateVideoAdRequest,
  IEditVideoAdRequest,
  IRepostVideoAdRequest,
} from "@/models/clientModels/VideoManagement/IVideoRequest";
import { AxiosError } from "axios";
import SuccesView from "./components/SuccesView";
import InsufficientCreditDialog from "./components/InsufficientCreditDialog";
import { QueryParams } from "@/models/adminModels/queryparams";

import { CardDescription } from "@/components/ui/card";
import PaginationClient from "@/client/layouts/PaginationClient";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import PreviewThumbnail from "./components/PreviewThumbnail";
import { formatToIsoDateString } from "@/helpers/dateFormatter";

interface HighlightDate {
  year: number;
  month: number;
  day: number;
  availability: number;
}
const vidadsPostMAX = 10;
// Construct video ad form schema using Zod
const VideoAdCreationFormSchema = z
  .object({
    action: z.enum(["Create", "Repost", "Edit"]),
    videoName: z.string().optional(),
    videoFile: z.instanceof(File).optional(),
    thumbnailName: z.string().optional(),
    thumbnailFile: z.instanceof(File).optional(),
    selectedStartDate: z.date().optional(),
    noMonths: z.number().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.action == "Create") {
      if (!data.videoFile) {
        ctx.addIssue({
          code: "custom",
          path: ["videoFile"],
          message: "Please select the Vidads file to upload",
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
      if (!data.videoFile) {
        ctx.addIssue({
          code: "custom",
          path: ["videoFile"],
          message: "Please select the Vidads file to upload",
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

export type VideoAdCreationFormType = z.infer<typeof VideoAdCreationFormSchema>;

const VideoAdManagement = () => {
  const [getVideoAdId, setVideoAdId] = useState(0);

  const [getAQouteFormDialog, setGetAQouteFormDialog] = useState(false);
  const [IsShowVideoForm, setIsShowVideoForm] = useState(false);
  const [inputVideoname, setInputVideoName] = useState("");

  const [isSuccessViewDialog, setIsSuccessViewDialog] = useState(false);
  const [triggerConfetti, setTriggerConfetti] = useState(false);

  const [getnoMonths, setnoMonths] = useState(0);
  const [getStartdate, setStartdate] = useState("");
  const [getExpiry, setExpiry] = useState("");

  const [getStrVid, setStrVid] = useState("");
  const [remainingCredits, setRemainingCredits] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isVideoAdGuideOpen, setIsVideoAdGuideOpen] = useState(false);
  const [isInvalid, setisInvalid] = useState(false);
  const [isVideoPreviewOpen, setisVideoPreviewOpen] = useState(false);
  // const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(null);
  // const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(null);
  const [highlightDates, sethighlightDates] = useState<HighlightDate[]>([]);
  const calendarRef = useRef(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [vidDetails, setVidDetails] = useState<IVideoAdsResponse | null>(null);
  const [thumbnailImage, setThumbnailImage] = useState<string | null>(null);
  const [isThumbnailDialogOpen, setIsThumbnailDialogOpen] = useState(false);
  const [btnSaveDisabled, setBtnSaveDisabled] = useState(false);
  // const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
  //   null,
  //   null,
  // ]);
  const [visibleVideos, setVisibleVideos] = useState<number[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [isloaded, setisloaded] = useState<QueryParams | null>(null);
  const [videoList, setvideoList] = useState<IVideoAdsResponse[]>([]);
  const [isInsufficientCreditDialogOpen, setIsInsufficientCreditDialogOpen] =
    useState(false);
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
  const [queryParamsVideo, setQueryParamsVideo] = useState<QueryParams>(
    defaultQueryParamsBanner
  );
  const [totalPages, settotalPages] = useState<number>(0);
  const truncateText = (text: string = "", maxLength = 90) => {
    if (text.length > maxLength) {
      return text.substring(0, maxLength) + "...";
    }
    return text;
  };

  const { data: videoCreditCount, refetch: refetchCreditCount } = useQuery({
    queryFn: async () => {
      const response = await _clientVideoAdService.getVideoAdCredits();
      return response.creditCount;
    },
    queryKey: ["remainingCredits"],
    refetchOnWindowFocus: true,
    enabled: true,
  });

  useEffect(() => {
    if (videoCreditCount) {
      setRemainingCredits(videoCreditCount.result);
    }
  }, [videoCreditCount]);

  // useEffect(() => {
  //   if (getnoMonths > 0 && getStartdate) {
  //     addMonth(getnoMonths, getStartdate);
  //   }
  // }, [getnoMonths, getStartdate]);
  const [isDeleteVideoAlertDialogOpen, setIsDeleteVideoAlertDialogOpen] =
    useState({
      open: false,
      videoAdId: 0,
    });

  const form = useForm<VideoAdCreationFormType>({
    resolver: zodResolver(VideoAdCreationFormSchema),
    defaultValues: {
      action: "Create",
      videoName: undefined,
      videoFile: undefined,
      thumbnailName: undefined,
      thumbnailFile: undefined,
      selectedStartDate: undefined,
      noMonths: undefined,
    },
  });

  const onClearForm = () => {
    form.reset({
      videoName: "",
      noMonths: undefined,
      selectedStartDate: undefined,
      videoFile: undefined,
      thumbnailName: "",
      thumbnailFile: undefined,
      action: form.getValues("action"),
    });
    setIsDeleteVideoAlertDialogOpen({ open: false, videoAdId: 0 });
    setVideoAdId(0);
    setInputVideoName("");
    setisVideoPreviewOpen(false);
    setStrVid("");
    setThumbnailImage("");
    fileInputRef.current != null ? (fileInputRef.current.value = "") : null;
  };

  const selectedItems = (v: IVideoAdsResponse) => {
    setVidDetails({
      videoPath: v.videoPath,
      isSuspended: v.isSuspended,
      videoName: v.videoName,
      startDate: v.startDate,
      endDate: v.endDate,
      length: v.length,
      id: v.id,
      clientInformationId: v.clientInformationId,
      duration: v.duration,
      videoThumbnailPath: v.videoThumbnailPath,
    });
    console.log("vidDetailsewe", vidDetails);
  };

  useEffect(() => {
    if (IsShowVideoForm) {
      muGetCalendarAvailList.mutate();
    }
  }, [IsShowVideoForm]);
  const muGetCalendarAvailList = useMutation({
    mutationFn: getCalendarDate,
    onSuccess: (d) => {
      sethighlightDates(d.data);
    },
    onError: (error: object) => {},
  });
  // const muGetCalendarAvailList = useMutation({
  //   mutationFn: _clientVideoAdService.getVidValidity,
  //   onSuccess: (d) => {
  //     sethighlightDates(d);
  //   },
  //   onError: (error: object) => {},
  // });
  // const handleDeleteVideoAd = (id: number) => {
  //   mutDelete.mutate(id);
  // };
  // const mutDelete = useMutation({
  //   mutationFn: (id: number) => _clientVideoAdService.deleteVideoAd(id),
  //   onSuccess: async (response) => {
  //     console.log(response);
  //     toast.success("Video successfully removed!");
  //     refetchVideoAds();
  //   },
  //   onError: (error: any) => {
  //     toast.error(`Error occurred ${error}`);
  //   },
  // });

  const addMonth = (monthNo: number, selectedDate: string) => {
    setExpiry(moment(selectedDate).add(monthNo, "months").format("YYYY-MM-DD"));
  };

  const getEndDate = () => {
    if (getStartdate && getnoMonths > 0) {
      const endDate = moment(getStartdate)
        .add(getnoMonths, "months")
        .format("YYYY-MM-DD");
      console.log(getEndDate);
      return endDate;
    }
    return undefined;
  };

  const calculateEndDate = () => {
    const startDate = getStartdate;
    const noOfMonths = getnoMonths;
    if (startDate && noOfMonths && noOfMonths > 0) {
      const endDate = moment(getStartdate)
        .add(getnoMonths, "months")
        .format("YYYY-MM-DD");
      console.log(getEndDate);
      // Set expiry
      // setExpiry(endDate);
      return endDate;
    }
    return undefined;
  };

  const handleEditVideoAd = (video: IVideoAdsResponse) => {
    onClearForm();
    const monthsDiff =
      new Date(video.endDate).getMonth() - new Date(video.startDate).getMonth();
    form.setValue("action", "Edit");
    form.setValue("selectedStartDate", new Date(video.startDate));
    form.setValue("videoName", video.videoName);
    form.setValue("noMonths", monthsDiff);
    setStrVid(video.videoPath);
    setVideoAdId(video.id);
    setIsShowVideoForm(true);
  };

  const handleRepostVideoAd = (video: IVideoAdsResponse) => {
    onClearForm();
    form.setValue("action", "Repost");
    form.setValue("videoName", video.videoName);
    setStrVid(video.videoPath);
    setVideoAdId(video.id);
    setIsShowVideoForm(true);
  };

  // const editVidAds = (vidObj: IVideoAdsResponse) => {
  //   setStrVid(vidObj.videoPath);
  //   setVideoAdsId(vidObj.id);
  //   setInputVideoName(vidObj.videoName);
  //   setSelectedStartDate(new Date(vidObj.endDate));
  //   setIsShowVideoForm(true);
  // };
  // const resetData = () => {
  //   setStrVid("");
  //   setSelectedStartDate(null);
  //   setSelectedEndDate(null);
  //   setVideoAdsId(0);
  //   setInputVideoName("");
  //   setSelectedFile(null);
  //   fileInputRef.current.value = "";
  // };

  const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputVideoName(event.target.value);
  };
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      form.setValue("videoFile", event.target.files[0]);
      setStrVid(URL.createObjectURL(event.target.files[0]));
    }
  };

  const handleThumbnailFileChange = (file: File | undefined) => {
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type: Only .jpeg, .jpg, or .png allowed");
      return;
    }

    const thumbnailName = file.name.replace(/\.[^/.]+$/, "");

    form.setValue("thumbnailFile", file);
    form.setValue("thumbnailName", thumbnailName);

    const reader = new FileReader();
    reader.onloadend = () => {
      setThumbnailImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };
  const handleDialog = (stat: boolean) => {
    setGetAQouteFormDialog(stat);
  };

  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);

  const dateTemplate = (date: CalendarDateTemplateEvent) => {
    const match = highlightDates.find(
      (d) =>
        d.month == date.month + 1 && d.day == date.day && d.year == date.year
    );
    const isDisabled = match?.availability == 0;
    const selectDate = (e) => {
      if (isDisabled) {
        //setisInvalid(true);
        toast.warning("The selected date is not available.");
        e.stopPropagation();
        e.preventDefault();
      } else {
        //setisInvalid(false);
      }
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const cellDates = new Date(date.year, date.month, date.day);
    const isPast = cellDates < today;

    const _available = {
      color: "#2C861D",
      bgcolor: "#E6F2E6",
    };
    const _notavailable = {
      color: "#F80114",
      bgcolor: "#FEF1F1",
    };

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          borderRadius: "50%", // ensures circular click area
          backgroundColor:
            isDisabled || isPast ? _notavailable.bgcolor : _available.bgcolor,
          textDecoration: isPast ? "line-through" : "none",
          color: isPast || isDisabled ? _notavailable.color : _available.color,
          pointerEvents: isPast ? "none" : "auto",
          opacity: isPast ? 0.5 : 1,
          cursor: isPast ? "not-allowed" : "pointer",
        }}
        onClick={selectDate}
      >
        {date.day}
      </div>
    );
  };

  const dateTemplate_20250618 = (date: CalendarDateTemplateEvent) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const cellDates = new Date(date.year, date.month, date.day);
    const isPast = cellDates < today;

    const _available = {
      color: "#2C861D",
      bgcolor: "#E6F2E6",
    };
    const _notavailable = {
      color: "#F80114",
      bgcolor: "#FEF1F1",
    };

    return (
      <div
        style={{
          textDecoration: isPast ? "line-through" : "none",
          // color: isPast ? "#999" : "inherit",
          color: isPast ? _notavailable.color : _available.color,
          pointerEvents: isPast ? "none" : "auto", // prevent click
          opacity: isPast ? 0.5 : 1,
          cursor: isPast ? "not-allowed" : "auto",
        }}
      >
        {date.day}
      </div>
    );
    // const match = highlightDates.find(
    //   (d) =>
    //     d.year === date.year && d.month === date.month + 1 && d.day === date.day
    // );

    // const isDisabled = match?.availability == 0;
    // const handleClick = (e) => {
    //   if (isDisabled) {
    //     toast.error("This date is not available");
    //     const dateObj = new Date(date);
    //     setisInvalid(true);
    //     e.stopPropagation();
    //     e.preventDefault();
    //   } else {
    //     setisInvalid(false);
    //   }
    // };

    // return (
    //   <div
    //     onClick={handleClick}
    //     className={`w-8 h-8 flex items-center justify-center rounded-full`}
    //     style={{
    //       color: isDisabled ? _notavailable.color : _available.color,
    //       backgroundColor: isDisabled
    //         ? _notavailable.bgcolor
    //         : _available.bgcolor,
    //     }}
    //   >
    //     {date.day}
    //   </div>
    // );
  };
  const {
    data: videoAds,
    isLoading,
    error,
    refetch: refetchVideoAds,
  } = useQuery({
    queryFn: () => _clientVideoAdService.getVideoAds(queryParamsVideo),
    queryKey: ["videoAds", queryParamsVideo],
    refetchOnWindowFocus: false,
  });

  const detailsActionViewState = () => {
    if (videoAds && videoAds.items.length > 0 && vidDetails !== null) {
      if (vidDetails.isSuspended) {
        return (
          <div className="flex gap-2 py-2 justify-end">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  onClick={() => {
                    onClearForm();
                    // setIsShowBannerForm(true);
                    // setIsAgreed(false);
                    // handleEditPost(bannerDetails);

                    handleEditVideoAd(vidDetails);
                  }}
                >
                  <SquarePen className="cursor-pointer" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Edit</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => {
                    setIsDeleteVideoAlertDialogOpen({
                      open: true,
                      videoAdId: vidDetails.id,
                    });
                  }}
                  variant="destructive"
                >
                  <Trash2 className="cursor-pointer text-red-500 mt-1" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Delete</p>
              </TooltipContent>
            </Tooltip>
          </div>
        );
      } else if (
        moment().isBetween(vidDetails.startDate, vidDetails.endDate) ||
        moment().isBefore(vidDetails.startDate)
      ) {
        return (
          <div className="flex gap-2 py-2 justify-end">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => {
                    //setIsDeleteBannerAletDialogOpen(true);
                    setIsDeleteVideoAlertDialogOpen({
                      open: true,
                      videoAdId: vidDetails.id,
                    });
                  }}
                  variant="destructive"
                >
                  <Trash2 className="cursor-pointer text-white" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Delete</p>
              </TooltipContent>
            </Tooltip>
          </div>
        );
      } else if (moment().isAfter(vidDetails.endDate)) {
        return (
          <div className="flex gap-2 py-2 justify-end">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  className="bg-lime-700 text-white"
                  onClick={() => {
                    //handleRepostBanner(bannerDetails);
                    setIsShowVideoForm(true);
                    handleRepostVideoAd(vidDetails);
                  }}
                >
                  <RefreshCcw />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Repost Banner Ad</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => {
                    //setIsDeleteBannerAletDialogOpen(true);
                    setIsDeleteVideoAlertDialogOpen({
                      open: true,
                      videoAdId: vidDetails.id,
                    });
                  }}
                  variant="destructive"
                >
                  <Trash2 className="cursor-pointer" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Delete</p>
              </TooltipContent>
            </Tooltip>
          </div>
        );
      }
    }
  };
  const getVidsStatusDisplay = (a: IVideoAdsResponse | null) => {
    if (videoAds && videoAds.items.length > 0 && a !== null) {
      if (a.isSuspended) {
        return (
          <span className="bg-red-100 text-red-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-red-900 dark:text-red-300">
            Suspended
          </span>
        );
      } else if (moment().isAfter(a.endDate)) {
        return (
          <span className="bg-gray-100 text-gray-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-gray-700 dark:text-gray-300">
            Expired
          </span>
        );
      } else if (moment().isBetween(a.startDate, a.endDate)) {
        return (
          <span className="bg-green-100 text-green-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-green-900 dark:text-green-300 pt-1">
            Active
          </span>
        );
      } else if (moment().isBefore(a.startDate)) {
        return (
          <span className="bg-blue-100 text-blue-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-green-900 dark:text-green-300 pt-1">
            Scheduled
          </span>
        );
      }
    }
  };
  const handlePageChange = (page: number) => {
    setQueryParamsVideo((prev) => ({
      ...prev,
      page: page,
    }));

    // updates state//
  };

  useEffect(() => {
    if (videoAds && videoAds.items.length > 0) {
      setVidDetails({
        videoPath: videoAds.items[0].videoPath,
        isSuspended: videoAds.items[0].isSuspended,
        videoName: videoAds.items[0].videoName,
        startDate: videoAds.items[0].startDate,
        endDate: videoAds.items[0].endDate,
        length: videoAds.items[0].length,
        id: videoAds.items[0].id,
        clientInformationId: videoAds.items[0].clientInformationId,
        duration: videoAds.items[0].duration,
        videoThumbnailPath: videoAds.items[0].videoThumbnailPath,
      });

      if (totalPages != videoAds.totalPages) {
        settotalPages(videoAds.totalPages);
      }
    }
  }, [videoAds, totalPages]);
  console.log(totalPages);
  refetchVideoAds()
    .then((res) => {})
    .catch((err) => {
      console.error("Failed to refresh video ads:", err);
    });
  const showSuccess = () => {
    setTriggerConfetti(false);
    setTimeout(() => {
      setIsSuccessViewDialog(true);
      setTriggerConfetti(true);
    }, 10);
  };
  const MAX_VIDEO_FILE_SIZE_MB = 20; // 20 MB
  const MAX_THUMBNAIL_FILE_SIZE_KB = 150 * 1024; // 150 KB
  const onSubmit = (data: VideoAdCreationFormType) => {
    // For handling action or edit request
    setBtnSaveDisabled(true);

    if (form.getValues("action") == "Create") {
      if (data && data.videoFile && data.selectedStartDate) {
        const newVideoAdModel: ICreateVideoAdRequest = {
          videoFile: data.videoFile,
          videoName: data.videoName!,
          thumbnailName: data.thumbnailName!,
          thumbnailFile: data.thumbnailFile!,

          //startDate: data.selectedStartDate!,
          startDate: formatToIsoDateString(data.selectedStartDate),
          noOfMonths: data.noMonths!,
        };
        const fileSizeMB = data.videoFile.size / (1024 * 1024);
        if (fileSizeMB > MAX_VIDEO_FILE_SIZE_MB) {
          toast.error(
            `Video file size exceeds the maximum limit of ${MAX_VIDEO_FILE_SIZE_MB} MB.`
          );
          setBtnSaveDisabled(false);
          return;
        }
        const thumbnailFileSizeMB = data.thumbnailFile
          ? data.thumbnailFile.size / (1024 * 1024)
          : 0;
        if (thumbnailFileSizeMB > MAX_THUMBNAIL_FILE_SIZE_KB) {
          toast.error(
            `Thumbnail file size exceeds the maximum limit of ${MAX_THUMBNAIL_FILE_SIZE_KB} MB.`
          );
          setBtnSaveDisabled(false);
          return;
        }

        createVideoAdMutation.mutate(newVideoAdModel);
      }

      return;
    }

    if (form.getValues("action") == "Edit") {
      if (data && data.videoFile && getVideoAdId != 0) {
        const request: IEditVideoAdRequest = {
          videoFile: data.videoFile,
          videoName: data.videoName!,
          thumbnailName: data.thumbnailName!,
          thumbnailFile: data.thumbnailFile!,
          videoId: getVideoAdId,
        };
        editVideoAdMutation.mutate(request);
      }
      return;
    }

    if (form.getValues("action") == "Repost") {
      if (data && getVideoAdId != 0) {
        const request: IRepostVideoAdRequest = {
          videoId: getVideoAdId,
          noOfMonths: data.noMonths!,
          videoName: data.videoName!,
          startDate: formatToIsoDateString(data.selectedStartDate!),
        };
        repostVideoAdMutation.mutate(request);
      }
      return;
    }
  };

  const createVideoAdMutation = useMutation({
    onMutate: () => {
      toast.loading("Creating video ad, please wait...", {
        id: "createVideoAd",
      });
    },
    mutationFn: _clientVideoAdService.postVideoAd,
    onSuccess: async (responseData) => {
      toast.dismiss("createVideoAd");
      showSuccess();
      toast.success(responseData.message);
      form.reset();
      await refetchCreditCount();
      await refetchVideoAds();
      setIsShowVideoForm(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.dismiss("createVideoAd");
      toast.error(
        error?.response?.data?.message ??
          "Unexpected error occurred. Please try again later."
      );
      setBtnSaveDisabled(false);
    },
  });

  const repostVideoAdMutation = useMutation({
    onMutate: () => {
      toast.loading("Reposting video ad, please wait...", { id: "reposting" });
    },
    mutationFn: _clientVideoAdService.repostVideoAd,
    onSuccess: async (responseData) => {
      toast.dismiss("reposting");
      toast.success(responseData.message);
      form.reset();
      await refetchVideoAds();
      setIsShowVideoForm(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.dismiss("reposting");
      toast.error(
        error.message ?? "Unexpected error occurred. Please try again later."
      );
      setBtnSaveDisabled(false);
    },
  });

  const editVideoAdMutation = useMutation({
    onMutate: () => {
      toast.loading("Updating video ad, please wait...", { id: "update" });
    },
    mutationFn: _clientVideoAdService.editVideoAd,
    onSuccess: async (responseData) => {
      toast.dismiss("update");
      toast.success(responseData.message);
      form.reset();
      await refetchVideoAds();
      setIsShowVideoForm(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.dismiss("update");
      toast.error(
        error.message ?? "Unexpected error occurred. Please try again later."
      );
      setBtnSaveDisabled(false);
    },
  });

  const getFormTitleText = () => {
    if (form.watch("action") == "Create") {
      return "Post New Video Ad";
    }

    if (form.watch("action") == "Edit") {
      return "Edit Video Ad";
    }

    if (form.watch("action") == "Repost") {
      return "Repost Video Ad";
    }
  };

  const isPreviewButtonDisabled = (
    selectedAction: "Create" | "Edit" | "Repost"
  ) => {
    if (btnSaveDisabled) {
      return true;
    } else {
      if (selectedAction === "Create") {
        return (
          !form.watch("videoFile") ||
          !form.watch("noMonths") ||
          !form.watch("videoName") ||
          !form.watch("selectedStartDate") ||
          !form.watch("thumbnailName") ||
          remainingCredits == 0
        );
      }

      if (selectedAction === "Edit") {
        return form.watch("videoFile") == undefined || remainingCredits == 0;
      }

      if (selectedAction === "Repost") {
        return (
          form.watch("videoName") == undefined ||
          form.watch("noMonths") == undefined ||
          form.watch("selectedStartDate") == undefined ||
          remainingCredits == 0
        );
      }
    }
  };

  const handleSuccessfulTransaction = () => {
    refetchVideoAds();
    refetchCreditCount();
    setisVideoPreviewOpen(false);
    setIsShowVideoForm(false);
  };

  const handleDeleteVideoAd = (videoAdToDelete: number) => {
    if (videoAdToDelete != 0) {
      deleteVideoAdMutation.mutate(videoAdToDelete);
    }
  };

  const deleteVideoAdMutation = useMutation({
    onMutate: () => {
      toast.loading("Deleting video ad, please wait...", { id: "delete" });
    },
    mutationFn: _clientVideoAdService.deleteVideoAd,
    onSuccess: (res) => {
      toast.dismiss("delete");
      toast.success(res.message);
      refetchVideoAds();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.dismiss("delete");
      toast.error(error.response?.data.message);
    },
  });

  const getVideoAStatusDisplay = (videoAd: IVideoAdsResponse) => {
    if (videoAd.isSuspended) {
      return (
        <div className="text-sm font-semibold text-right px-5 mt-2  text-red-600">
          SUSPENDED
        </div>
      );
    }
    if (moment().isBefore(videoAd.startDate)) {
      return (
        <div className="text-sm font-semibold text-right px-5 mt-2  text-blue-600">
          SCHEDULED
        </div>
      );
    }
    if (moment().isBetween(videoAd.startDate, videoAd.endDate)) {
      return (
        <div className="text-sm font-semibold text-right px-5 mt-2  text-green-600">
          ACTIVE
        </div>
      );
    }

    if (moment().isAfter(videoAd.endDate)) {
      return (
        <div className="text-sm font-semibold text-right px-5 mt-2  text-red-600">
          EXPIRED
        </div>
      );
    }
  };

  // const getActionButtons = (videoAd: IVideoAdsResponse) => {
  //   if (videoAd.isSuspended) {
  //     return (
  //       <div className="flex items-center justify-between mt-3">
  //         <SquarePen
  //           className="cursor-pointer"
  //           onClick={() => {
  //             onClearForm();
  //             handleEditVideoAd(videoAd);
  //           }}
  //         />
  //         <Label className="bg-red-700 text-white px-5 py-2 rounded-md">
  //           Suspended
  //         </Label>
  //       </div>
  //     );
  //   }

  //   if (
  //     moment().isBetween(videoAd.startDate, videoAd.endDate) ||
  //     moment().isBefore(videoAd.startDate)
  //   ) {
  //     return (
  //       <div className="flex items-center justify-between mt-3">
  //         <Button
  //           variant="destructive"
  //           onClick={() =>
  //             setIsDeleteVideoAlertDialogOpen({
  //               open: true,
  //               videoAdId: videoAd.id,
  //             })
  //           }
  //         >
  //           Remove
  //         </Button>
  //       </div>
  //     );
  //   }

  //   if (moment().isAfter(videoAd.endDate)) {
  //     return (
  //       <div className="flex items-center justify-between mt-3">
  //         <Button
  //           variant="outline"
  //           onClick={() => {
  //             setIsShowVideoForm(true);
  //             handleRepostVideoAd(videoAd);
  //           }}
  //         >
  //           Repost
  //         </Button>
  //       </div>
  //     );
  //   }
  // };

  useEffect(() => {
    if (!videoAds || videoAds.items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = Number(entry.target.getAttribute("data-index"));
          if (entry.isIntersecting) {
            setVisibleVideos(
              (prev) => (prev.includes(index) ? prev : [...prev, index]) // avoid duplicates
            );
            observer.unobserve(entry.target); // stop observing once visible
          }
        });
      },
      { threshold: 0.25 }
    );

    // Only observe videos that exist and are not already visible
    videoRefs.current.forEach((video, idx) => {
      if (video && !visibleVideos.includes(idx)) {
        observer.observe(video);
      }
    });

    return () => {
      observer.disconnect(); // clean up everything in one go
    };
  }, [videoAds, visibleVideos]);
  console.log("formwatch", form.watch());
  return (
    <section className="px-7 py-4">
      {IsShowVideoForm && (
        <div className="h-full flex items-center justify-center w-[100%] mp-[37px] mt-[37px]">
          <div className="h-[500px] mr-[17px]">
            <div className="grid gap-4">
              <div className="grid gap-2 text-center">
                <h1 className="text-xl font-semibold text-green-500">
                  {getFormTitleText()}
                </h1>
              </div>
              <div className=" gap-2 w-full flex items-center justify-center">
                <div className="flex justify-center border border-border p-3 h-[500px] w-[425px]">
                  {getStrVid && (
                    <video
                      src={getStrVid}
                      controls
                      className="h-full w-full object-cover rounded"
                    ></video>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="w-[425px]">
            <div className="grid gap-2 text-center">
              <div className="flex justify-end">
                <X
                  className="cursor-pointer"
                  onClick={() => {
                    onClearForm();
                    setIsShowVideoForm(false);
                  }}
                />
              </div>
              {remainingCredits > 0 ? (
                <>
                  <p className="text-green-500">
                    You have{" "}
                    <span className="text-green-500 font-semibold">
                      {remainingCredits} Video Ad credits
                    </span>{" "}
                    left.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-balance text-muted-foreground text-red-500">
                    No Video Ad credits ({remainingCredits}) left. Please
                    purchase more to continue
                  </p>
                </>
              )}
            </div>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4 mt-4 text-foreground"
              >
                <div className="grid gap-2">
                  <Label>Video Name: </Label>
                  <div className="card flex justify-content-center w-full">
                    <Controller
                      name="videoName"
                      control={form.control}
                      render={({ field }) => (
                        <Input
                          id="name"
                          value={field.value}
                          type="text"
                          onChange={field.onChange}
                          disabled={remainingCredits == 0}
                        ></Input>
                      )}
                    />
                  </div>
                </div>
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
                                ? form.watch("noMonths")?.toString()
                                : ""
                            }
                            onValueChange={async (val) => {
                              form.setValue("noMonths", Number(val));
                              await setnoMonths(Number(val));
                              // calculateEndDate();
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
                {(form.watch("action") == "Create" ||
                  form.watch("action") == "Repost") && (
                  <div className="grid gap-2">
                    <Label>Select Start Date: </Label>
                    <div className="card flex justify-content-center w-full">
                      <Controller
                        name="selectedStartDate"
                        control={form.control}
                        render={({ field }) => (
                          <Calendar
                            ref={calendarRef}
                            value={form.watch("selectedStartDate")}
                            disabled={remainingCredits == 0}
                            onChange={async (e) => {
                              const selectedDate = new Date(e.value);
                              selectedDate.setHours(0, 0, 0, 0);
                              console.log("selectedDate", selectedDate);
                              const today = new Date();
                              today.setHours(0, 0, 0, 0);

                              // setStartdate(
                              //   `${selectedDate.getFullYear()}-${String(
                              //     selectedDate.getMonth() + 1
                              //   )}`
                              // );

                              if (selectedDate < today) {
                                e.stopPropagation();
                                e.preventDefault();
                                toast.error("Invalid selected date");
                                await form.setValue(
                                  "selectedStartDate",
                                  undefined
                                );
                              } else {
                                await form.setValue(
                                  "selectedStartDate",
                                  selectedDate
                                );

                                setStartdate(selectedDate.toDateString());

                                // calculateEndDate();
                              }
                            }}
                            minDate={todayMidnight}
                            dateFormat="yy-mm-dd"
                            dateTemplate={dateTemplate}
                            style={{
                              borderRadius: "8px",
                              border: "1px solid #9ca3af",
                              padding: "5px 15px",
                              fontSize: "16px",
                            }}
                            theme={{
                              calendarBackground: "red",
                            }}
                            showIcon
                          />
                        )}
                      />
                    </div>
                    <Label>End Date: </Label>
                    <div className="card flex justify-content-center w-full">
                      <Input
                        value={calculateEndDate()}
                        type="text"
                        disabled={true}
                      />
                    </div>
                  </div>
                )}

                {form.watch("action") != "Repost" && (
                  <div className="grid gap-2">
                    <Label
                      htmlFor="subject"
                      className="text-sm font-medium text-muted-foreground "
                    >
                      Upload Your Video Here:
                    </Label>
                    <Controller
                      name="videoName"
                      control={form.control}
                      render={({ field }) => (
                        <Input
                          id="picture"
                          type="file"
                          accept=".mp4, .mov"
                          ref={fileInputRef}
                          disabled={remainingCredits == 0}
                          onChange={handleFileChange}
                        />
                      )}
                    />

                    <Label
                      htmlFor="subject"
                      className="text-sm font-medium text-muted-foreground "
                    >
                      Upload Video Thumbnail Here:
                    </Label>
                    <div className="flex flex-row justify-center items-center gap-2">
                      <Controller
                        name="thumbnailName"
                        control={form.control}
                        render={({ field }) => (
                          <Input
                            id="tpicture"
                            type="file"
                            accept=".jpg, .png"
                            ref={fileInputRef}
                            disabled={remainingCredits === 0}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                (file as any).fileType = ".jpg";
                                field.onChange(file); // ✅ update form value
                                handleThumbnailFileChange(file);
                              } else {
                                field.onChange(undefined); // ✅ reset if user removes file
                              }
                            }}
                          />
                        )}
                      />

                      <Button
                        disabled={fileInputRef.current?.files?.length === 0}
                        onClick={(e) => {
                          e.preventDefault();
                          setIsThumbnailDialogOpen(true);
                        }}
                      >
                        <Eye />
                      </Button>
                    </div>

                    <p
                      className="mt-1 text-blue-900 font-bold cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        setIsVideoAdGuideOpen(true);
                      }}
                    >
                      <small>Video Advertising Guide</small>
                    </p>
                  </div>
                )}
                <div className="grid gap-2">
                  <div className="flex justify-between space-x-2 mt-4">
                    <div className="w-[50%]">
                      <Button
                        disabled={isPreviewButtonDisabled(form.watch("action"))}
                        className="w-[100%]"
                        onClick={(e) => {
                          if (getnoMonths > remainingCredits) {
                            e.preventDefault();
                            setIsInsufficientCreditDialogOpen(true);
                          }
                        }}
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

      <div className={`${IsShowVideoForm ? "hidden" : ""} `}>
        <div className="flex justify-between mb-3">
          <div>
            <h2 className="text-xl font-semibold ">My Video Ads</h2>
            <p className="text-muted-foreground text-lg ">
              You have{" "}
              <span className="font-bold text-black">{remainingCredits}</span>{" "}
              Video Ad Credits remaining
            </p>
          </div>
          <Button
            // className={videoAds && videoAds.items.length > 0 ? "" : "hidden"}
            // disabled={videoAds && videoAds.items.length >= vidadsPostMAX}
            onClick={() => {
              if (remainingCredits > 0) {
                onClearForm();
                form.setValue("action", "Create");
                setIsShowVideoForm(true);
              } else {
                setIsInsufficientCreditDialogOpen(true);
              }
              setBtnSaveDisabled(false);
            }}
          >
            Post new Video Ad
          </Button>
        </div>

        {/* Vid Ads List */}
        <div className="flex flex-col md:flex-row justify-between border-border mt-4">
          <div className="flex justify-between w-[100%]">
            <div className="w-full">
              {/* Vid Items List */}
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
                  {videoAds && videoAds.items.length > 0 ? (
                    videoAds.items.map(
                      (videoAd: IVideoAdsResponse, index: number) => (
                        <div
                          key={index}
                          className="border-2 p-3 cursor-pointer flex flex-col 
              hover:border-lime-400 
              hover:shadow-lg hover:shadow-lime-100"
                          onClick={() => selectedItems(videoAd)}
                        >
                          <div className="w-full h-full flex items-center justify-center overflow-hidden">
                            <img
                              data-index={index}
                              src={videoAd.videoThumbnailPath ?? ""}
                              alt={videoAd.videoName}
                              className="w-full h-full object-cover shadow-md"
                            />
                          </div>

                          <CardDescription className="mt-2">
                            <h5 className="text-sm font-semibold text-center tracking-tight text-gray-900 dark:text-white mt-4 break-words">
                              {truncateText(videoAd.videoName, 15)}
                            </h5>

                            <div className="grid grid-cols-2 items-center mb-2">
                              <div>
                                Views:{" "}
                                <span className="font-normal">
                                  {videoAd.viewCount}
                                </span>
                              </div>
                              <div className="flex justify-end">
                                {getVidsStatusDisplay(videoAd)}
                              </div>
                            </div>
                          </CardDescription>
                        </div>
                      )
                    )
                  ) : (
                    <div className="col-span-4 row-span-2 flex flex-col items-center justify-center h-full text-center p-8">
                      <h2 className="text-xl font-semibold text-gray-700">
                        No Video Ads Available
                      </h2>
                      <p className="text-gray-500 mt-2 mb-6">
                        You haven’t posted any video ads yet. Start by creating
                        one today!
                      </p>
                      <Button
                        className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-3 rounded-lg shadow-md transition"
                        onClick={() => {
                          if (remainingCredits > 0) {
                            onClearForm();
                            form.setValue("action", "Create");
                            setIsShowVideoForm(true);
                          } else {
                            setIsInsufficientCreditDialogOpen(true);
                          }
                          setBtnSaveDisabled(false);
                        }}
                      >
                        {remainingCredits === 0
                          ? "Buy Video Ad Credits"
                          : "Post New Video Ad"}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Pagination */}
              {!isLoading && videoAds && videoAds.items.length > 0 && (
                <div className="mt-6">
                  <PaginationClient
                    data={videoAds}
                    totalPage={totalPages === 0 ? undefined : totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </div>

            {/* DETAILS SELECTED VID */}
            <div className="px-3 border border-gray-200 pt-0">
              <div className="w-[500px] py-6 px-3 pt-0 ">
                <div className="bg-white shadow-xl rounded-lg overflow-hidden border-gray-200 border border-t-0 rounded-t-none">
                  <div className="bg-cover bg-center mt-2">
                    <video
                      src={vidDetails?.videoPath}
                      controls
                      className="mx-auto rounde bg-black w-[450px] h-[480px]"
                    />
                  </div>
                  <div className="p-4">
                    <p className="uppercase tracking-wide text-sm font-bold text-gray-700">
                      Video Ads name
                    </p>
                    <p className="text-3xl text-gray-900 break-words">
                      {truncateText(vidDetails?.videoName)}
                    </p>
                  </div>
                  <div className="flex p-4 border-t border-gray-300 text-gray-700 text-[12px]">
                    <div className="flex-1 inline-flex items-center">
                      <p>
                        <span className="text-gray-900 font-bold">
                          Status :{" "}
                        </span>{" "}
                        {getVidsStatusDisplay(vidDetails)}
                      </p>
                    </div>
                    <div className="flex-1 inline-flex items-center">
                      <p>
                        <span className="text-gray-900 font-bold">
                          Duration :{" "}
                        </span>
                        {vidDetails?.duration}
                        {vidDetails?.duration === 1 ? " Month" : " Months"}
                      </p>
                    </div>
                  </div>
                  <div className="flex p-4 border-t border-gray-300 text-gray-700 text-[12px]">
                    <div className="flex-1 inline-flex items-center">
                      <p>
                        <span className="text-gray-900 font-bold">
                          Start date :
                        </span>{" "}
                        {moment(vidDetails?.startDate).format("MMM D, YYYY")}
                      </p>
                    </div>
                    <div className="flex-1 inline-flex items-center">
                      <p>
                        <span className="text-gray-900 font-bold">
                          Expiry date :
                        </span>{" "}
                        {moment(vidDetails?.endDate).format("MMM D, YYYY")}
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
      <VideoAdGuide
        isOpen={isVideoAdGuideOpen}
        onOpenChange={setIsVideoAdGuideOpen}
      />
      <VideoAdPreview
        videoAdFormData={form.getValues()}
        videoPath={getStrVid}
        getVideoAdsId={getVideoAdId}
        setIsShowVideoForm={setIsShowVideoForm}
        isOpen={isVideoPreviewOpen}
        onOpenChange={setisVideoPreviewOpen}
        onSuccessfulTransaction={handleSuccessfulTransaction}
      />
      <DeleteVideoAdAlertDialog
        isOpen={isDeleteVideoAlertDialogOpen.open}
        onOpenChange={(open) =>
          setIsDeleteVideoAlertDialogOpen({ open, videoAdId: 0 })
        }
        onRemove={() => {
          handleDeleteVideoAd(isDeleteVideoAlertDialogOpen.videoAdId);
          // console.log('Video ID to remove:', isDeleteVideoAlertDialogOpen.videoAdId);
          setIsDeleteVideoAlertDialogOpen({ open: false, videoAdId: 0 });
        }}
      />
      <SuccesView
        triggerConfetti={triggerConfetti}
        isOpen={isSuccessViewDialog}
        onOpenChange={(open) => {
          setIsSuccessViewDialog(open);
          refetchCreditCount();
        }}
        setTriggerConfetti={setTriggerConfetti}
      />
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
      {isThumbnailDialogOpen && (
        <PreviewThumbnail
          thumbnailImage={thumbnailImage}
          isOpen={isThumbnailDialogOpen}
          onOpenChange={setIsThumbnailDialogOpen}
        />
      )}
    </section>
  );
};

export default VideoAdManagement;
