import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useEffect, useState } from "react";

import {
  BriefcaseBusiness,
  Users,
  Star,
  CheckCircle,
  BadgeX,
  SmileIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { type ChartConfig } from "@/components/ui/chart";

import {
  XAxis,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Tooltip,
  YAxis,
  Bar,
} from "recharts";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";
import { ScrollArea } from "@/components/ui/scroll-area";
import ClientDetailFormDialog from "./components/ClientDetailFormDialog";
import { formatDate } from "@/helpers/dateFormatter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { _dashboardService } from "@/services/client/DashboardService";

import SignalRService from "@/services/SignalRService";
import UploadMultipleDocumentDialog from "./components/UploadMultipleDocumentDialog";
import ActiveCredits from "./components/ActiveCredits";
import { getAnnouncementList } from "@/services/client/Announcement/ServicesAnnouncement";
import newTag from "@/assets/New.png";
import { Skeleton } from "@/components/ui/skeleton";

const chartConfig = {
  // client: {
  //   label: "Client",
  //   color: "hsl(var(--chart-1)",
  // },
  count: {
    label: "Applicant",
    color: "hsl(var(--chart-2)",
  },
} satisfies ChartConfig;

// interface CardData {
//   name: string;
//   fallBackName: string;
//   link: string;
//   dateTime: Date;
// }

// const sampleData: CardData[] = [
//   {
//     name: "John Doe",
//     fallBackName: "JD",
//     link: "https://docs.google.com/document/d/1vXx2t1Uw0b_e_gO8lEYm6Y5XjE0R64BWOspZf9A8xk/edit?usp=sharing",
//     dateTime: "2024-10-29 10:00am",
//   },
//   {
//     name: "Jane Smith",
//     fallBackName: "JS",
//     link: "https://docs.google.com/document/d/2bYy3u5Fv4e7h_Q0WsL7rP1uRmT7JtJFIg5Y3A9B7Xo/edit?usp=sharing",
//     dateTime: "2024-10-28 2:30pm",
//   },
//   {
//     name: "Michael Johnson",
//     fallBackName: "MJ",
//     link: "https://docs.google.com/document/d/3cYf4s1Xw6fZ_d_rQmK8sH6uPkR5O8QXb7Y3M9C6DZo/edit?usp=sharing",
//     dateTime: "2024-10-27 09:45am",
//   },
//   {
//     name: "Emily Davis",
//     fallBackName: "ED",
//     link: "https://docs.google.com/document/d/4dZg5t2Xx7fW_c_oRnN9vP3vQjR8P9RfA6Z2N0A8Fwo/edit?usp=sharing",
//     dateTime: "2024-10-26 4:15pm",
//   },
//   {
//     name: "David Martinez",
//     fallBackName: "DM",
//     link: "https://docs.google.com/document/d/5eAg6u3Yy8gX_e_pSmP0wQ4wTtQ9S0XhA7Z3O1B9Gxo/edit?usp=sharing",
//     dateTime: "2024-10-25 11am",
//   },
//   {
//     name: "Sophia Brown",
//     fallBackName: "SB",
//     link: "https://docs.google.com/document/d/6fBh7v4Yz9hY_f_qTnR1xS5xTtQ0U1YgB8Z4P2C0Hzo/edit?usp=sharing",
//     dateTime: "2024-10-24 1:45pm",
//   },
// ];

export default function Dashboard() {
  const navigate = useNavigate();
  const [isClientDetailFormDialogOpen, setIsClientDetailFormDialogOpen] =
    useState(false);

  const [isDocumentUploadDialogOpen, setIsDocumentUploadDialogOpen] =
    useState(false);

  const [client, setClient] = useState<{
    companyName: string;
    companyEmail: string;
  } | null>(null);

  const [profileMonthlyVisit, setprofileMonthlyVisit] = useState<
    { month: string; count: number; anonymousCount: number }[]
  >([]);
  const [showClassification, setShowClassification] = useState(true);

  const { data: dashboardDataCount, isLoading: isDashboardDataCountLoading } =
    useQuery({
      queryFn: () => _dashboardService.getDashboardData(),
      queryKey: ["dashboardDataCount"],
    });

  const {
    data: accountStatus,
    isLoading: isVerificationStatusLoading,
    error,
  } = useQuery({
    queryFn: async () => _dashboardService.getVerificationStatus(),
    queryKey: ["verificationStatus"],
    refetchOnWindowFocus: false,
  });

  const profileVisit = useQuery({
    queryFn: async () => _dashboardService.getProfileVisits(),
    queryKey: ["profileVisits"],
    refetchOnWindowFocus: false,
  });
  // console.log("profileVisit", profileVisit.data);
  useEffect(() => {
    if (accountStatus) {
      // if (accountStatus.isNewAccount == true) {
      //   setIsClientDetailFormDialogOpen(true);
      // }

      if (
        accountStatus.hasUploadedAnyDocuments == false &&
        accountStatus.isNewAccount == false
      ) {
        setIsDocumentUploadDialogOpen(true);
      } else {
        setIsDocumentUploadDialogOpen(false);
      }
    }
  }, [accountStatus]);

  const [getAnnounce, setAnnounce] = useState([]);

  const _annoucelist = useMutation({
    mutationFn: getAnnouncementList,
    onSuccess: (d) => {
      let _data = d.data;
      if (d.msg != undefined && d.msg != "") {
        if (d.msg == "invalid") {
          _Message.requestInvalid(d.msg);
        } else if (d.msg == "success") {
          _Message.requestSuccess(d.msg);
        }
      } else {
        setAnnounce(_data.result);
      }
    },
    onError: (error: object) => {
      console.error(error.status);
    },
  });

  useEffect(() => {}, [getAnnounce]);

  useEffect(() => {
    _annoucelist.mutate("announcement-list");

    const interval = setInterval(() => {
      _annoucelist.mutate("announcement-list");
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    SignalRService.startConnection("chathub");
    SignalRService.subscribeToEvent("ReceiveAnnouncement", (newMessage) => {
      console.log(newMessage);
    });
    return () => {
      SignalRService.stopConnection();
    };
  }, []);

  useEffect(() => {
    const retrievedString = localStorage.getItem("client-profile");
    if (retrievedString) {
      try {
        const retrievedObject = JSON.parse(retrievedString);
        setClient(retrievedObject);
      } catch (error) {
        console.error("Error parsing JSON", error);
      }
    }
  }, []);

  const redirectToPostedJobsPage = () => {
    navigate("/client/posted-jobs");
  };

  const redirectToReviewsPage = () => {
    navigate("/client/reviews");
  };
  const isVerified = accountStatus?.isAccountVerified;
  // console.log(getAnnounce.length, "Announcement Dashboard client");

  // const getLastSixMonthsObject = ({
  //   month,
  //   count,
  // }: {
  //   month: string;
  //   count: number;
  // }) => {
  //   const currentDate = new Date();

  //   for (let i = 0; i < 6; i++) {
  //     const d = new Date(
  //       currentDate.getFullYear(),
  //       currentDate.getMonth() - i,
  //       1
  //     );
  //     const _month = d.toLocaleString("default", {
  //       month: "short",
  //     });
  //     console.log("Month " + _month);
  //     console.log("Month: " + month + " count: " + count);
  //     if (_month.toLocaleLowerCase().includes(month.toLocaleLowerCase()))

  //     // Push object with the new key
  //   }

  //   // Optional: reverse for chronological order

  // };

  useEffect(() => {
    const monthsArray: {
      month: string;
      count: number;
      anonymousCount: number;
    }[] = [];

    const monthlyVisits = profileVisit.data?.data?.monthlyVisits;
    if (monthlyVisits && Array.isArray(monthlyVisits)) {
      monthlyVisits.forEach((v: any) => {
        monthsArray.push({
          month: v.month.substring(0, 3),
          count: v.count,
          anonymousCount: v.anonymousCount,
        });
      });

      setprofileMonthlyVisit(monthsArray);
    }
  }, [profileVisit.data]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 ">
      <div className="">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-semibold">Dashboard</h2>
        </div>

        <div className="grid md:grid-cols-wrapper-dashboard gap-4">
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4 justify-center items-center">
              {/* Active Jobs Card */}
              {isDashboardDataCountLoading ? (
                <Card className="hover:border-primary dark:bg-primary cursor-pointer dark:border dark:border-gray-700 dark:rounded-xl">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>
                        <Skeleton className="h-6 w-24 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                      </CardTitle>
                      <Skeleton className="h-5 w-5 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="flex justify-center items-center mb-1">
                      <Skeleton className="h-10 w-12 rounded-md bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card
                  className="hover:border-primary rounded-xl border border-border/50  transition-all duration-200 cursor-pointer group backdrop-blur-sm"
                  onClick={redirectToPostedJobsPage}
                >
                  <CardHeader className="">
                    <div className="flex justify-between items-center">
                      <CardTitle>Active Jobs</CardTitle>
                      <BriefcaseBusiness
                        size={20}
                        className="text-muted-foreground"
                      />
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="flex justify-center items-center mb-1">
                      <h2 className="text-3xl font-bold">
                        {dashboardDataCount && dashboardDataCount.length > 0
                          ? dashboardDataCount[0].activeJobsCount
                          : 0}
                      </h2>
                    </div>
                  </CardContent>
                </Card>
              )}
              {/* Applied Applicants */}
              {isDashboardDataCountLoading ? (
                <Card 
                  className="hover:border-primary rounded-xl border border-border/50  transition-all duration-200 cursor-pointer group backdrop-blur-sm"
                  >
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>
                        <Skeleton className="h-6 w-24 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                      </CardTitle>
                      <Skeleton className="h-5 w-5 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="flex justify-center items-center mb-1">
                      <Skeleton className="h-10 w-12 rounded-md bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card
                  className="hover:border-primary rounded-xl border border-border/50  transition-all duration-200 cursor-pointer group backdrop-blur-sm"
                  onClick={redirectToPostedJobsPage}
                >
                  <CardHeader className="">
                    <div className="flex justify-between items-center">
                      <CardTitle>Applied Applicants</CardTitle>
                      <Users size={20} className="text-muted-foreground" />
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="flex justify-center items-center mb-1">
                      <h2 className="text-3xl font-bold">
                        {dashboardDataCount && dashboardDataCount.length > 0
                          ? dashboardDataCount[0].appliedApplicantCount
                          : 0}
                      </h2>
                    </div>
                  </CardContent>
                </Card>
              )}
              {/* Reviews Card */}
              {isDashboardDataCountLoading ? (
                <Card 
                  className="hover:border-primary rounded-xl border border-border/50  transition-all duration-200 cursor-pointer group backdrop-blur-sm"
                  >
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>
                        <Skeleton className="h-6 w-24 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                      </CardTitle>
                      <Skeleton className="h-5 w-5 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="flex justify-center items-center mb-1">
                      <Skeleton className="h-10 w-12 rounded-md bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card
                  className="hover:border-primary rounded-xl border border-border/50  transition-all duration-200 cursor-pointer group backdrop-blur-sm"
                  onClick={redirectToReviewsPage}
                >
                  <CardHeader className="">
                    <div className="flex justify-between items-center">
                      <CardTitle>Reviews</CardTitle>
                      <Star size={20} className="text-muted-foreground" />
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="flex justify-center items-center mb-1">
                      <h2 className="text-3xl font-bold">
                        {dashboardDataCount && dashboardDataCount.length > 0
                          ? dashboardDataCount[0]?.reviewCount
                          : 0}
                      </h2>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="grid md:grid-cols-[2fr_3fr] gap-4">
              <Card className="h-full hover:border-primary">
                {profileVisit.isLoading ? (
                  // 🟡 Whole Card Loading Skeleton
                  <div className="flex flex-col justify-center items-center p-6 space-y-4">
                    <Skeleton className="h-6 w-1/3 rounded-md bg-gray-300 dark:bg-gray-700 animate-pulse" />{" "}
                    {/* header */}
                    <Skeleton className="h-48 w-full rounded-md bg-gray-300 dark:bg-gray-700 animate-pulse" />{" "}
                    {/* chart */}
                    <Skeleton className="h-4 w-2/3 rounded-md bg-gray-300 dark:bg-gray-700 animate-pulse" />{" "}
                    {/* footer */}
                  </div>
                ) : (
                  <>
                    <CardHeader className="text-lg font-medium">
                      Profile Visits
                    </CardHeader>

                    <CardContent className="!p-2">
                      {!profileVisit.data?.data &&
                      profileMonthlyVisit.length <= 0 ? (
                        // 🔴 Empty State
                        <div className="flex flex-col items-center justify-center h-48 text-center p-8 w-full">
                          <div className="text-5xl text-gray-400 animate-bounce">
                            📉
                          </div>
                          <p className="text-gray-500 dark:text-gray-400 mt-2">
                            No profile visits yet
                          </p>
                        </div>
                      ) : (
                        // 🟢 Chart Display
                        <div className="h-[350px] w-full">
                          <ResponsiveContainer>
                            <BarChart
                              data={profileMonthlyVisit}
                              margin={{
                                top: 20,
                                right: 0,
                                left: 0,
                                bottom: 30,
                              }}
                            >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="month" />
                              <YAxis />
                              <Tooltip />
                              {/* <Legend wrapperStyle={{ marginTop: 20 }} /> */}
                              <Bar
                                dataKey="anonymousCount"
                                stackId="a"
                                name="Anonymous"
                                fill="#78787aff"
                              />
                              count
                              <Bar
                                dataKey="count"
                                stackId="a"
                                name="Applicant"
                                fill="#82ca9d"
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </CardContent>
                  </>
                )}
              </Card>

              <Card                   className="hover:border-primary rounded-xl border border-border/50  transition-all duration-200 cursor-pointer group backdrop-blur-sm"
>
                <CardHeader className="col-2 rounded-t-md bg-primary-gradient text-primary-foreground pb-1">
                  <div className="flex -mt-5">
                    <SmileIcon className="h-20 w-20 text-yellow-500 -ml-5" />
                    <div>
                      <CardTitle className="text-6xl text-yellow-500">
                        Exciting News!
                      </CardTitle>
                      <CardDescription className="text-white font-sans ml-2 italic">
                        Click the announcement to see full details
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <Separator />
                <ScrollArea className="h-[350px]" viewportRef={null}>
                  {getAnnounce && getAnnounce.length > 0 ? (
                    getAnnounce.map((_announcement) => {
                      const now = new Date();
                      const isNew =
                        now <=
                        new Date(
                          new Date(_announcement.postedDate).getTime() +
                            5 * 24 * 60 * 60 * 1000
                        );

                      return (
                        <div
                          className="border-b p-3 flex justify-between items-start relative w-full ml-[20px] mt-[10px]"
                          key={_announcement.id}
                        >
                          {/* ✅ Show "New" badge */}
                          {isNew && (
                            <img
                              src={newTag}
                              alt="New"
                              className="absolute -left-5 -top-3 w-[50px] h-[40px] z-10"
                            />
                          )}

                          <div>
                            <CardTitle
                              className="text-muted-foreground mb-2 underline hover:cursor-pointer dark:border dark:border-gray-700 dark:rounded-xl"
                              onClick={() => navigate("/client/announcements")}
                            >
                              {_announcement.anTitle}
                            </CardTitle>

                            <CardDescription>
                              {_announcement.anBody.length > 90
                                ? _announcement.anBody.substring(0, 90) + "...."
                                : _announcement.anBody}
                            </CardDescription>
                          </div>

                          <p className="text-muted-foreground mr-[20px]">
                            {formatDate(_announcement.postedDate.split("T")[0])}
                          </p>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8 w-full">
                      <div className="text-5xl text-green-500 animate-bounce">
                        📢
                      </div>
                      <p className="text-gray-600 mt-4 font-semibold">
                        No announcements right now
                      </p>
                      <p className="text-gray-400 text-sm">
                        Check back soon for updates!
                      </p>
                    </div>
                  )}
                </ScrollArea>
              </Card>
            </div>
          </div>
          <div className="self-start flex flex-col gap-y-3 top-0">
            <Card
                              className="hover:border-primary rounded-xl border border-border/50  transition-all duration-200 cursor-pointer group backdrop-blur-sm"
>
              <CardHeader>
                <CardTitle className="text-lg">
                  My Verification Status
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="flex justify-center items-center">
                  <div className="flex flex-col gap-y-2">
                    {isVerificationStatusLoading ? (
                      <>
                        <Skeleton className="mx-auto h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                        <Skeleton className="h-6 w-28 mx-auto bg-gray-300 dark:bg-gray-700 animate-pulse" />
                      </>
                    ) : accountStatus?.isAccountVerified ? (
                      <>
                        <CheckCircle className="mx-auto text-green-500 w-8 h-8" />
                        <p className="text-lg font-bold">Verified!</p>
                      </>
                    ) : (
                      <>
                        <BadgeX className="mx-auto text-red-500 w-8 h-8" />
                        <p className="text-lg font-bold">Not Verified</p>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>

              {!isVerificationStatusLoading &&
                accountStatus &&
                !accountStatus.isAccountVerified && (
                  <CardFooter className="flex justify-end">
                    <Button
                      onClick={() => navigate("/client/account-verification")}
                    >
                      Verify My Account
                    </Button>
                  </CardFooter>
                )}
            </Card>
            <ActiveCredits />
          </div>
        </div>
      </div>
      <ClientDetailFormDialog
        isOpen={isClientDetailFormDialogOpen}
        onOpenChange={setIsClientDetailFormDialogOpen}
        onSubmitCompanyDetails={() => setIsDocumentUploadDialogOpen(true)}
      />

      <UploadMultipleDocumentDialog
        isOpen={isDocumentUploadDialogOpen}
        onOpenChange={setIsDocumentUploadDialogOpen}
      />
    </div>
  );
}
