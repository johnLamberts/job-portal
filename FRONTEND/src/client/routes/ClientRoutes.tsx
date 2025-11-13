//[Current]
//--Last Date Modif: 2025-09-15
//--Mdif by: Jason Labenia
//[Recent]
//--Date: 2025-09-15
//--Name: Jason Labenia
//--Purpose:
//Change note(version):
//--0.0[25-09-15];

import { lazy, Suspense } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { ThemeProvider } from "@/provider/theme-provider";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { _pageService, IAuthorizedPages } from "@/services/PageService";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
// ---------- AUTH ----------
const Login = lazy(() => import("../pages/Login/Login"));
const EmailVerification = lazy(
  () => import("../pages/Email/EmailVerification")
);
const Registration = lazy(() => import("../pages/Register/Registration"));
const RegistrationStatus = lazy(
  () => import("../pages/Register/RegistrationStatus")
);

// ---------- DASHBOARD ----------
const Dashboard = lazy(() => import("../pages/Dashboard/Dashboard"));

// ---------- ACCOUNT MANAGEMENT ----------
const MainAccount = lazy(() => import("../pages/MainAccount/MainAccount"));
const AccountSetting = lazy(
  () => import("../pages/AccountSetting/AccountSetting")
);
const SubAccount = lazy(() => import("../pages/SubAccount/SubAccount"));

// ---------- JOB MANAGEMENT ----------
const PostedJobs = lazy(() => import("../pages/Jobs/PostedJob/PostedJob"));
const CreateJobPost = lazy(
  () => import("../pages/Jobs/CreateJob/CreateJobPost")
);
const EditJobPost = lazy(() => import("../pages/Jobs/EditJobPost/EditJobPost"));

const RepostJobAd = lazy(() => import("../pages/Jobs/RepostJob/RepostJobAd"));

const AppliedApplicants = lazy(
  () => import("../pages/Jobs/AppliedApplicants/AppliedApplicants")
);

// ---------- COMMUNICATION ----------
const Messages = lazy(() => import("../pages/Messages/Messages"));

// ---------- PACKAGES & PAYMENTS ----------
const CurrentPackageDetails = lazy(
  () => import("../pages/PackageSelection/CurrentPackageDetails")
);
const SelectPlan = lazy(() => import("../pages/SelectPlan/SelectPlan"));
const BuyPackage = lazy(() => import("../pages/BuyPackage/BuyPackage"));
const BuyPackageCheckout = lazy(() => import("../pages/BuyPackage/Checkout"));
const BuyPackageSuccessPage = lazy(() => import("../pages/BuyPackage/Success"));

const CampaignPage = lazy(() => import("../pages/Campaigns/Campaigns"));
const CampaignCheckout = lazy(
  () => import("../pages/Campaigns/components/CampaignCheckout")
);
const PaymentList = lazy(() => import("../pages/Payments/PaymentList"));

// ---------- PROFILE & VERIFICATION ----------
const AccountVerification = lazy(
  () => import("../pages/AccountVerification/account-verification")
);
const Verification = lazy(() => import("../pages/Verification/Verification"));

// ---------- ADVERTISEMENTS ----------
const BannerManagement = lazy(
  () => import("../pages/BannerManagement/BannerManagement")
);
const VideoAdManagement = lazy(
  () => import("../pages/VideoManagement/VideoAdManagement")
);

// ---------- CALENDAR & NOTIFICATIONS ----------

const Notification = lazy(() => import("../pages/Notification/Notification"));

// ---------- CREDITS ----------
const CreditConsumptionHistory = lazy(
  () => import("../pages/CreditConsumptionHistory/CreditConsumptionHistory")
);
//----------- MEMBERSHIP -------
const SubscriptionSuccessPage = lazy(
  () => import("../pages/PremiumMembership/Success")
);
// const PremiumMembership = lazy(
// () => import("../pages/PremiumMembership/PremiumMembership")
// );

// ---------- OTHER PAGES ----------
const Reviews = lazy(() => import("../pages/Reviews/Reviews"));
const ScoutApplicant = lazy(
  () => import("../pages/ScoutApplicant/ScoutApplicant")
);
const Announcement = lazy(() => import("../pages/Announcement/Announcement"));

import ClientLayout from "../layouts/ClientLayout";
import ProtectedRoute from "@/components/RouteGuard/ProtectedRoute";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import NotFound from "../pages/Jobs/NotFound/NotFound";
import Unauthorized from "@/components/ErrorPages/Unauthorized";
import RedirectIfAuthenticated from "@/components/RouteGuard/RedirectIfAuthenticated";
import SavedByApplicants from "../pages/Jobs/SavedByApplicants/SavedByApplicants";
import ExpiredJobs from "../pages/Jobs/ExpiredJob/ExpiredJob";
import HistoryScoutApplicant from "../pages/ScoutApplicant/HistoryScoutApplicant/HistoryScoutApplicant";
import CheckoutPage from "../pages/PremiumMembership/Checkout";
import PremiumMembership from "../pages/PremiumMembership/PremiumMembership";

import Subscription from "../pages/Subscription/Subscription";
import Success from "../pages/success";
import SinglePurchaseMaster from "../pages/SinglePurchase/SinglePurchaseMaster";
import SinglePurchaseCart from "../pages/SinglePurchase/components/SinglePurchaseCart";
import CheckoutSinglePurchase from "../pages/SinglePurchase/components/Checkout";
import Orders from "../pages/Orders/Orders";
import OrderDetails from "../pages/Orders/OrderDetails/OrderDetails";
import RegisterForm from "../pages/Register/Registration20250617";
import { AxiosError } from "axios";
import { _dashboardService } from "@/services/client/DashboardService";
import NotVerifiedPage from "../shared/NotVerifiedPage";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import SuccessPageInvoice from "../pages/SinglePurchase/success/invoice";
import GetAQuoteFormDialogClient from "../shared/GetAQuoteFormDialogClient";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {};

const ClientRoutes = (props: Props) => {
  const [isNewPage, setIsNewPage] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const location = useLocation();
  const navigate = useNavigate();
  const loginToken = useSelector((state: RootState) => state.auth.accessToken);
  const currentUser = useSelector((state: RootState) => state.auth);
  const [isVerified, setisVerified] = useState(false);
  const [country, setCountry] = useState<string | null>(null);
  const [authorizedPagesServer, setAuthorizedPagesServer] = useState<
    IAuthorizedPages[]
  >([]);

  const isAuthenticated = loginToken ? true : false;
  const userRole =
    useSelector((state: RootState) => state.auth.role)?.trim() || "";
  // console.log("Current role: ", userRole);
  var authorizedPages = useSelector(
    (state: RootState) => state.auth.authorizedPages
  );

  //GET COUNTRY
  const { data: companyProfile } = useQuery({
    queryFn: () => _clientProfileService.getMainProfile(),
    queryKey: ["companyMainProfile"],
    refetchOnWindowFocus: false,
  });

  const {
    data: isAccountVerified,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["isVerified"],
    queryFn: _dashboardService.getVerificationStatus,
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (isAccountVerified && isAccountVerified.isAccountVerified == true) {
      setisVerified(true);
      setIsOpen(true);
    } else {
      setisVerified(false);
      setIsOpen(false);
    }
  }, [isAccountVerified]);
  // const {
  //   data: authorizedPages,
  //   isLoading,
  //   error,
  // } = useQuery({
  //   queryFn: _pageService.getAuthorizedPagesForClientPortal,
  //   queryKey: ["authorizedPages"],
  // });
  const reqVerification: string[] = [
    "/client/create-job-posting",
    "/client/posted-jobs",
    "/client/expired-jobs",
    "/client/manage-banners",
    "/client/manage-videos",
    "/client/scout-applicants",
    "/client/scout-applicants/history",
  ];

  // useEffect(() => {
  //   setisVerified(0);
  //   verifyAccount.mutate();
  // }, [location.pathname]); // triggers when the URL path changes
  // useEffect(() => {
  //   reloadSidemenu.mutate();
  // }, []);

  const handleBack = () => {
    navigate("/client/account-verification");
  };
  /*navigate verification message*/

  const nverfPage = () => {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Card className="w-[40%]">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              Please verify your account to Access this Feature!.{" "}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full flex flex-col justify-center items-center gap-3 text-center">
              <CardDescription className="text-center text-base">
                <Button variant={"outline"} onClick={handleBack}>
                  Verify my Account
                </Button>
                {/* </Link> */}
              </CardDescription>
              <CardDescription className="text-xl font-bold">
                {/* Thank you! */}
              </CardDescription>
            </div>
          </CardContent>
        </Card>
      </div>
    );
    //return  <AccountVerification />;
  };
  const protectedClientRoutes = [
    // ---------- ACCOUNT MANAGEMENT ----------
    {
      pageIndex: "MainAccount",
      path: "/main-account",
      element: <MainAccount />,
      hasAuthorization: false,
      hasToBeVerified: false,
    },
    {
      pageIndex: "MainAccount",
      path: "/account-setting",
      element: <AccountSetting />,
      hasAuthorization: false,
      hasToBeVerified: false,
    },
    {
      pageIndex: "SubAccount",
      path: "/sub-accounts",
      element: <SubAccount />,
      hasAuthorization: false,
      hasToBeVerified: true,
    },

    // ---------- JOB MANAGEMENT ----------
    // {
    //   pageIndex: "CreateJob",
    //   path: "/create-job-posting",
    //   element:
    //     isVerified === 0 ? (
    //       <div>Verifying Account...</div>
    //     ) : isVerified === 1 ? (
    //       <CreateJobPost />
    //     ) : (
    //       nverfPage()
    //     ),
    // },
    {
      pageIndex: "CreateJob",
      path: "/create-job-posting",
      element: <CreateJobPost />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "EditJob",
      path: "/edit-job-posting/:jobId",
      element: <EditJobPost />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "EditJob",
      path: "/repost-job-posting/:jobId",
      element: <RepostJobAd />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    // {
    //   pageIndex: "PostedJobs",
    //   path: "/posted-jobs",
    //   element:
    //     isVerified === 0 ? (
    //       <div>Verifying Account...</div>
    //     ) : isVerified === 1 ? (
    //       <PostedJobs />
    //     ) : (
    //       nverfPage()
    //     ),
    // },
    {
      pageIndex: "PostedJobs",
      path: "/posted-jobs",
      element: <PostedJobs />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "PostedJobs",
      path: "/expired-jobs",
      element: <ExpiredJobs />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "AppliedApplicants",
      path: "/posted-jobs/:jobId?/applicants",
      element: <AppliedApplicants />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "AppliedApplicants",
      path: "/posted-jobs/:jobId?/saves",
      element: <SavedByApplicants />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },

    // ---------- PACKAGES & PAYMENTS ----------
    {
      pageIndex: "CurrentPackage",
      path: "/current-package",
      element: <CurrentPackageDetails />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "ChoosePlan",
      path: "/buy-package",
      element: <BuyPackage />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "ChoosePlan",
      path: "/buy-package/checkout",
      element: <BuyPackageCheckout />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "ChoosePlan",
      path: "/buy-package/success",
      element: <BuyPackageSuccessPage />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    /* new success for single-purchase */
    {
      pageIndex: "LimitedTimeOffer",
      path: "/campaign",
      element: <CampaignPage />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "LimitedTimeOffer",
      path: "/campaign/checkout",
      element: <CampaignCheckout />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "ChoosePlan",
      path: "/buy-credits",
      element: <SelectPlan />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "BuyCredits",
      path: "/payment",
      element: <PaymentList />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },

    // ---------- PROFILE & VERIFICATION ----------
    {
      pageIndex: "AccountVerification",
      path: "/account-verification",
      element: <AccountVerification />,
      hasAuthorization: false,
      hasToBeVerified: false,
    },

    // ---------- COMMUNICATION ----------
    {
      pageIndex: "Messages",
      path: "/messages",
      element: <Messages />,
      hasAuthorization: false,
      hasToBeVerified: false,
    },

    // ---------- CALENDAR & NOTIFICATIONS ----------
    // {
    //   pageIndex: "CalendarBooking",
    //   path: "/calendar-booking",
    //   element: <CalendarBooking />,
    // },
    // {
    //   pageIndex: "Notifications",
    //   path: "/notifications/:id?",
    //   element: <Notification />,
    // },

    // ---------- ADVERTISEMENTS ----------
    {
      pageIndex: "BannerAds",
      path: "/manage-banners",
      element: <BannerManagement />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "VideoAds",
      path: "/manage-videos",
      element: <VideoAdManagement />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    // ---------- OTHER PAGES ----------
    {
      pageIndex: "Reviews",
      path: "/reviews",
      element: <Reviews />,
      hasAuthorization: false,
      hasToBeVerified: true,
    },
    {
      pageIndex: "ScoutApplicant",
      path: "/scout-applicants",
      element: <ScoutApplicant />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "ScoutHistory",
      path: "/scout-applicants/history",
      element: <HistoryScoutApplicant />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "Announcements",
      path: "/announcements",
      element: <Announcement />,
      hasAuthorization: false,
      hasToBeVerified: false,
    },
    {
      pageIndex: "CreditsMembership",
      path: "/premium-membership",
      element: <PremiumMembership />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      //pageIndex: "CreditsMembership",
      pageIndex: "ConsumptionHistory",
      path: "/subscriptions/credit-history",
      element: <CreditConsumptionHistory />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "CreditsMembership",
      path: "/orders",
      element: <Orders />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "CreditsMembership",
      path: "/orders/:orderId",
      element: <OrderDetails />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "CreditsMembership",
      path: "/premium-membership/checkout",
      element: <CheckoutPage />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "CreditsMembership",
      path: "/subscriptions",
      element: <Subscription />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "CreditsMembership",
      path: "/subscriptions/credits",
      element: <Subscription />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "CreditsMembership",
      path: "/payment/subscription/confirmation",
      element: <SubscriptionSuccessPage />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "CreditsMembership",
      path: "/payment/success",
      element: <Success />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },

    {
      pageIndex: "ChoosePlan",
      path: "/single-purchase",
      element: <SinglePurchaseMaster />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },

    {
      pageIndex: "ChoosePlan",
      path: "/single-purchase/cart",
      element: <SinglePurchaseCart />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "ChoosePlan",
      path: "/single-purchase/checkout",
      element: <CheckoutSinglePurchase />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },
    {
      pageIndex: "BuyCredits",
      path: "/payment/success",
      element: <Success />,
      hasAuthorization: true,
      hasToBeVerified: true,
    },

    // ---------- DASHBOARD ----------
    {
      pageIndex: "Dashboard",
      path: "/dashboard",
      element: <Dashboard />,
      hasAuthorization: false,
      hasToBeVerified: false,
    },
  ];

  const reloadSidemenu = useMutation({
    mutationFn: _pageService.getAuthorizedPagesForClientPortal,
    onSuccess: async (responseData) => {
      setAuthorizedPagesServer(responseData);
    },
    onError: (error: AxiosError<{ message: string }>) => {},
  });
  // const verifyAccount = useMutation({
  //   mutationFn: _clientUploadedDocumentService.getUploadedDocuments,
  //   onSuccess: async (responseData) => {
  //     if (reqVerification.includes(location.pathname)) {
  //       const allVerified: boolean = responseData.every(
  //         (item) => item.verificationStatus === true
  //       );
  //       setisVerified(allVerified ? 1 : 9);

  //       //dummy
  //       //setisVerified(1); verified
  //       //setisVerified(2); not verified
  //     }
  //   },
  //   onError: (error: AxiosError<{ message: string }>) => {},
  // });

  // useEffect(() => {
  //   if (authorizedPagesServer && authorizedPagesServer.length > 0)
  //     authorizedPages = authorizedPagesServer;
  // }, [authorizedPagesServer]);

  // console.log("Authorized pages", authorizedPages);
  let counter = 0;

  const isVerifiedAndAuthorized = (currentPage: {
    pageIndex: string;
    path: string;
    element: JSX.Element;
    hasAuthorization: boolean;
    hasToBeVerified: boolean;
  }) => {
    // if (currentPage.path === "/premium-membership") {
    // console.log(
    // `=====================================================currentPage.path is ${
    // currentPage.path
    // } and counter is:   ${counter++}`
    // );
    // console.log(
    // `========================isVerfied: ${isVerified} and isLoading is:   ${isLoading}`
    // );
    //return <CheckoutPage />;
    // }

    var authorizedPage = authorizedPages.find(
      (authPage) => authPage.pageIndex === currentPage.pageIndex
    );

    //CLENT
    if (currentUser.role == "Client") {
      //DONNOT DELETE
      // console.log("=====================================================");
      // console.log(`Is Verfied: ${isAccountVerified?.isAccountVerified}`); //Checker if verified/not [undefined/true/false]
      // console.log(`Is pageIndex: ${currentPage.pageIndex}`); //Default or no need auth [true/false]
      // console.log(`Is path: ${currentPage.path}`); //Default or no need auth [true/false]
      // console.log(`Is Default: ${currentPage.hasAuthorization}`); //Default or no need auth [true/false]
      // console.log(`Is Authorized: ${authorizedPage?.pageIndex}`); //Checker if allowed to access [undefined/string]
      // console.log(`Is isLoading: ${isLoading}`);
      // console.log(`Is isVerified: ${isVerified}`); //Checker if verified/not [undefined/true/false]
      // console.log("=====================================================");
      {
        /* START CLIENT DEFAULT PAGES */
      }
      if (currentPage.path === "/dashboard") {
        return currentPage.element;
      }
      if (currentPage.path === "/messages") {
        return currentPage.element;
      }
      if (currentPage.path === "/announcements") {
        return currentPage.element;
      }
      if (currentPage.path === "/reviews") {
        return currentPage.element;
      }
      if (currentPage.path === "/main-account") {
        return currentPage.element;
      }
      if (currentPage.path === "/account-verification") {
        return currentPage.element;
      }
      {
        /* END CLIENT DEFAULT PAGES */
      }
      //1st check if account is verified
      if (!isVerified && !isLoading) {
        //returned false
        return (
          <NotVerifiedPage
            country={companyProfile?.country ?? ""}
            backGroundElement={currentPage.element}
          />
        );
      } else {
        //returned tru
        //2nd check if account is allowed to access this page
        // if (authorizedPage === undefined) {
        //   //return <Navigate to={"/client/401"} />;
        //   return (
        //     <GetAQuoteFormDialogClient
        //       isOpen={isOpen}
        //       onOpenChange={setIsOpen}
        //     />
        //   );
        // }

        if (
          authorizedPage === undefined &&
          (currentPage.pageIndex === "VideoAds" ||
            currentPage.pageIndex === "ScoutApplicant" ||
            currentPage.pageIndex === "BannerAds" ||
            currentPage.pageIndex === "PostedJobs" ||
            currentPage.pageIndex === "CreateJob" ||
            currentPage.pageIndex === "EditJob" ||
            currentPage.pageIndex === "AppliedApplicants" ||
            currentPage.pageIndex === "ScoutHistory")
        ) {
          // Handle VideoAds case here
          return <Navigate to={"/client/401"} />;
        } else if (authorizedPage === undefined) {
          // console.log("authorizedPage", authorizedPage);
          return (
            <GetAQuoteFormDialogClient
              isOpen={isOpen}
              onOpenChange={setIsOpen}
            />
          );
        }

        //return currentPage.element;
      }
      //Fallback
      return currentPage.element;

      //SUB ACCOUNT
    } else if (currentUser.role == "SubAccount") {
      if (authorizedPage === undefined) {
        return <Navigate to={"/client/401"} />;
      }

      //Fallback/Default
      return currentPage.element;
    }

    // // if unauthorized
    // if (authorizedPage == undefined && currentUser.role == "Client") {
    //   return <Navigate to={"/client/401"} />;
    // }

    // if (authorizedPage != undefined && currentUser.role == "SubAccount") {
    // return currentPage.element;
    // } else {
    // return <Navigate to={"/client/401"} />;
    // }
  };

  // useEffect(() => {
  // if (isNewPage) {
  // setIsOpen(true);
  // } else {
  // setIsOpen(false);
  // }

  // return setIsNewPage(false);
  // }, [isNewPage]);

  return (
    <>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        {/* <BrowserRouter> */}
        <Routes>
          {/* ---------- AUTH ---------- */}
          <Route
            path={"/login"}
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-screen">
                    {/* Left side - login form */}
                    <div className="flex flex-col justify-center w-1/2 px-20 space-y-6 bg-slate-200">
                      {/* Logo */}
                      <div className="flex items-center space-x-2">
                        <Skeleton className="h-6 w-6 rounded-full" />
                        <Skeleton className="h-6 w-32" />
                      </div>

                      {/* Title */}
                      <Skeleton className="h-8 w-48 mt-4" />

                      {/* Subtitle */}
                      <Skeleton className="h-4 w-96" />

                      {/* Email field */}
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-full rounded-md" />
                      </div>

                      {/* Password field */}
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-full rounded-md" />
                      </div>

                      {/* Forgot password link */}
                      <Skeleton className="h-4 w-32" />

                      {/* Login button */}
                      <Skeleton className="h-10 w-full rounded-md" />

                      {/* Create account button */}
                      <Skeleton className="h-10 w-full rounded-md" />
                    </div>

                    {/* Right side - image + register text */}
                    <div className="hidden md:flex flex-col justify-center items-center w-1/2 bg-gray-50 space-y-4">
                      <Skeleton className="h-[350px] w-[280px] rounded-xl" />{" "}
                      {/* image */}
                      <Skeleton className="h-10 w-60" />{" "}
                      {/* Register for Free text */}
                      <Skeleton className="h-4 w-80" /> {/* caption */}
                    </div>
                  </div>
                }
              >
                <RedirectIfAuthenticated
                  isAuthenticated={isAuthenticated}
                  role={userRole}
                >
                  <Login />
                </RedirectIfAuthenticated>
              </Suspense>
            }
          />
          <Route
            path={"/register-account"}
            element={
              <Suspense fallback={<div>Loading...</div>}>
                <RedirectIfAuthenticated
                  isAuthenticated={isAuthenticated}
                  role={userRole}
                >
                  <RegisterForm />
                </RedirectIfAuthenticated>
              </Suspense>
            }
          />

          <Route
            path={"/email-verification"}
            element={
              <Suspense fallback={<div>Loading...</div>}>
                <RedirectIfAuthenticated
                  isAuthenticated={isAuthenticated}
                  role={userRole}
                >
                  <EmailVerification />
                </RedirectIfAuthenticated>
              </Suspense>
            }
          />
          <Route
            path={"/register-account"}
            element={
              <Suspense fallback={<div>Loading...</div>}>
                <RedirectIfAuthenticated
                  isAuthenticated={isAuthenticated}
                  role={userRole}
                >
                  <RegisterForm />
                </RedirectIfAuthenticated>
              </Suspense>
            }
          />
          <Route
            path={"/registration-status"}
            element={
              <Suspense fallback={<div>Loading...</div>}>
                <RedirectIfAuthenticated
                  isAuthenticated={isAuthenticated}
                  role={userRole}
                >
                  <RegistrationStatus />
                </RedirectIfAuthenticated>
              </Suspense>
            }
          />

          <Route
            path="/401"
            element={
              <Suspense fallback={<div>Not found</div>}>
                <Unauthorized userRole={userRole} />
              </Suspense>
            }
          />

          <Route
            path="*"
            element={
              <Suspense fallback={<div>Not found</div>}>
                <NotFound />
              </Suspense>
            }
          />
          <Route
            path="/payment/success"
            element={
              <Suspense fallback={<div>Not found</div>}>
                <Success />
              </Suspense>
            }
          />
          <Route
            path="/single-purchase/success"
            element={
              <Suspense fallback={<div>Not found</div>}>
                <SuccessPageInvoice />
              </Suspense>
            }
          />
          {/*  */}
          {/* ---------- CLIENT LAYOUT (PROTECTED ROUTES) ---------- */}
          <Route
            element={
              <Suspense fallback={<div>Loading...</div>}>
                <ProtectedRoute
                  isAuthenticated={isAuthenticated}
                  userRole={userRole}
                  allowedRoles={["Client", "SubAccount"]}
                  redirectToPath={"/client/login"}
                >
                  <ClientLayout />
                </ProtectedRoute>
              </Suspense>
            }
          >
            {protectedClientRoutes
              // .filter(
              //   (route) =>
              //     authorizedPages?.find(
              //       (authorizedPage) =>
              //         authorizedPage.route.toLowerCase() ===
              //         route.path.toLowerCase()
              //     ) != undefined
              // )
              .map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={
                    // <Suspense fallback={<div>Loading...</div>}>

                    <Suspense fallback={<div></div>}>
                      {isVerifiedAndAuthorized(route)}
                    </Suspense>
                  }
                />
              ))}
          </Route>
        </Routes>
        {/* </BrowserRouter> */}
      </ThemeProvider>
    </>
  );
};

export default ClientRoutes;
