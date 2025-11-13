import { ThemeProvider } from "@/provider/theme-provider";

import AdminLayout from "./layouts/AdminLayout";
import { Route, Routes } from "react-router-dom";
import LoginLayout from "./layouts/LoginLayout";
import Login from "./pages/Login/Login";
import AnnoucementEditor from "./pages/AnnouncementManagement/AnnoucementEditor";
import HiringCompanies from "./pages/Client/HiringCompanies";
import CreditAuthorization from "./pages/CreditAuthorization/CreditAuthorization";
import Dashboard from "./pages/Dashboard/Dashboard";

import PackageList from "./pages/Package/PackageList";
import PaymentList from "./pages/Payments/PaymentList";
import Promos from "./pages/Promos/Promos";
import ReportedReviews from "./pages/ReportedReviews/ReportedReviews";
import ScoutEmailBundles from "./pages/ScoutEmailBundles/ScoutEmailBundles";
import SubscriptionPriceList from "./pages/SubscriptionPrice/SubscriptionPriceList";
import TermsAndCondition from "./pages/TermsAndCondition/TermsAndCondition";
import PositionMaster from "./pages/PositionMaster/PositionMaster";
import PageMaster from "./pages/PageMaster/PageMaster";
import TypeList from "./pages/Typelist/TypeList";

import RecruimentFirms from "./pages/Client/RecruitmentFirms";
import UserMaster from "./pages/UserMaster/UserMaster";

import FaqEditor from "./pages/FaqManagement/FaqEditor";
import AccountVerification from "./pages/AccountVerification/AccountVerfication";
import Messages from "./pages/Messages/Messages";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import PackagePriceMaster from "./pages/PlanAndPackages/PackagePriceMaster";
import SpecialCampaign from "./pages/Campaigns/SpecialCampaign";
import VoucherPromocode from "./pages/Campaigns/Voucher&Promocode";
import JobAdSinglePurchaseMaster from "./pages/SinglePurchase/JobAd/JobAdSinglePurchaseMaster";
import ScoutEmailSinglePurchase from "./pages/SinglePurchase/ScoutEmail/ScoutEmailSinglePurchase";
import BannerAdSinglePurchase from "./pages/SinglePurchase/BannerAd/BannerAdSinglePurchase";
import SinglePurchaseHistory from "./pages/SinglePurchase/SinglePurchaseHistory/SinglePurchaseHistory";
import VideoAdSinglePurchase from "./pages/SinglePurchase/VideoAd/VideoAdSinglePurchase";
import CustomizedPackages from "./pages/PlanAndPackages/CustomizedPackages";
import CustomPackageHistory from "./pages/PlanAndPackages/components/CustomPackageHistory";
import MembershipPlan from "./pages/Membership/MembershipPlan";
import Webhooks from "./pages/Membership/Webhook";
import ApplicantAccountsVerified from "./pages/Applicant/ApplicantAccounts";
import ApplicantAccountsUnVerified from "./pages/Applicant/UnverifiedApplicantsAccounts";
import RedirectIfAuthenticated from "@/components/RouteGuard/RedirectIfAuthenticated";
import { Suspense } from "react";
import Subscriber from "./pages/Membership/Subscriber";
import MyIncome from "./pages/MyIncome/MyIncome";
import AuthWatcher from "./pages/AuthWatcher";
import Blog from "./pages/BlogManagement/Blog";
import Invoice from "./pages/Invoice/Invoice";
// import MembershipPlan from "./pages/Membership/MembershipPlan";
// import Webhooks from "./pages/Membership/Webhook";
type Props = {};

const AdminRoutes = (props: Props) => {
  const loginToken = useSelector((state: RootState) => state.auth.accessToken);
  const currentUser = useSelector((state: RootState) => state.auth);

  const isAuthenticated = loginToken ? true : false;
  const userRole =
    useSelector((state: RootState) => state.auth.role)?.trim() || "";
  console.log("Current role: ", userRole);
  var authorizedPages = useSelector(
    (state: RootState) => state.auth.authorizedPages
  );

  console.log("Authorized pages", authorizedPages);

  const protectedPageAdminRoutes = [];
  const protectedSubPageAdminRoutes = [
    "Hiring Companies",
    "Recruitment Firms",
    "User Master",
    "Type List",
    "Price Master",
    "Position Master",
    "Page Master",
    "Terms and Conditions",
    "FAQ",
    "Create Job Posting",
    "Posted Jobs",
    "Account Verification",
    "Announcement",
    "Scout Applicant",
    "Package Price Master",
    "Special Campaigns",
    "Vouchers & Promocode",
    "Customized Packages",
    "Vouchers & Promocode",
    "Membership Plan",
    "Webhook",
    "Premium Subscribers",
    "Verified Applicants",
    "Unverified Applicants",
  ];

  const subPageToParentMap: Record<string, string> = {
    "Hiring Companies": "Client",
    "Recruitment Firms": "Client",
    "Account Verification": "Client",
    "Credit Authorization": "",
    "User Master": "Master",
    "Position Master": "Master",
    "Reported Reviews": "",
    "Verified Applicants": "Applicants",
    "Unverified Applicants": "Applicants",
    "Terms and Conditions": "Content Management",
    FAQ: "Content Management",
    Announcement: "Content Management",
    Chat: "",
    "Package Price Master": "Plan & Packages",
    "Customized Packages": "Plan & Packages",
    "Special Campaigns": "Campaigns",
    "Vouchers & Promocode": "Campaigns",
    "Job Ad": "Single Purchase",
    "Scout Email": "Single Purchase",
    "Banner Ad": "Single Purchase",
    "Video Ad": "Single Purchase",
    "Membership Plan": "Membership",
    Webhook: "Membership",
    "Premium Subscribers": "Membership",
  };

  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <AuthWatcher />
      <Routes>
        <Route element={<LoginLayout />}>
          <Route
            path="*"
            element={
              <Suspense fallback={<div>Loading...</div>}>
                <RedirectIfAuthenticated
                  isAuthenticated={isAuthenticated}
                  role={userRole}
                >
                  <Login
                    onLogin={function (auth: boolean): void {
                      throw new Error("Function not implemented.");
                    }}
                  />
                </RedirectIfAuthenticated>
              </Suspense>
            }
          />
        </Route>

        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/messages/messages" element={<Messages />} />
          <Route
            path="/messages/reported-reviews"
            element={<ReportedReviews />}
          />
          <Route
            path="/messages/announcement"
            element={<AnnoucementEditor />}
          />
          <Route
            path="/clients/hiring-companies"
            element={<HiringCompanies />}
          />
          <Route
            path="/clients/recruitment-firms"
            element={<RecruimentFirms />}
          />
          <Route
            path="/clients/account-verification"
            element={<AccountVerification />}
          />
          <Route
            path="/clients/credit-authorization"
            element={<CreditAuthorization />}
          ></Route>
          <Route
            path="/applicants/verified-applicants"
            element={<ApplicantAccountsVerified />}
          />
          <Route
            path="/applicants/unverified-applicants"
            element={<ApplicantAccountsUnVerified />}
          />
          <Route path="/purchases/order-management" element={<Invoice />} />
          <Route path="/purchases/premium-members" element={<Subscriber />} />
          <Route path="/purchases/my-income" element={<MyIncome />} />
          <Route
            path="/single-purchase/job-ad"
            element={<JobAdSinglePurchaseMaster />}
          />
          <Route
            path="/single-purchase/scout-email"
            element={<ScoutEmailSinglePurchase />}
          />
          <Route
            path="/single-purchase/banner-ad"
            element={<BannerAdSinglePurchase />}
          />
          <Route
            path="/single-purchase/video-ad"
            element={<VideoAdSinglePurchase />}
          />
          <Route
            path="/single-purchase/history"
            element={<SinglePurchaseHistory />}
          />
          <Route
            path="/plans-and-packages/standard"
            element={<PackagePriceMaster />}
          />
          <Route
            path="/plan-and-packages/customized-packages/history"
            element={<CustomPackageHistory />}
          />
          <Route
            path="/plans-and-packages/customized"
            element={<CustomizedPackages />}
          />
          <Route path="/payments" element={<PaymentList />} />
          <Route path="/promos" element={<Promos />} />
          <Route path="/packages-price-master" element={<PackageList />} />
          <Route
            path="/subscription-price-master"
            element={<SubscriptionPriceList />}
          />
          <Route path="/scout-email-bundles" element={<ScoutEmailBundles />} />
          <Route path="/content-management/faq" element={<FaqEditor />} />
          <Route path="/content-management/blog" element={<Blog />} />
          <Route
            path="/content-management/terms-and-conditions"
            element={<TermsAndCondition />}
          />

          {/* <Route path="/messages" element={<Messages />} /> */}
          <Route path="/master/user-master" element={<UserMaster />} />
          <Route path="/master/type-list" element={<TypeList />} />
          {/* <Route path="/master/price-master" element={<PriceMaster />} /> */}
          <Route path="/master/position-master" element={<PositionMaster />} />
          <Route path="/master/page-master" element={<PageMaster />} />
          {/* <Route path="/chat" element={<Messages />} /> */}
          <Route path="/messages/messages" element={<Messages />} />          <Route
            path="/membership/membership-plan"
            element={<MembershipPlan />}
          />
          <Route path="/membership/webhook" element={<Webhooks />} />
          <Route
            path="/campaigns/special-campaign"
            element={<SpecialCampaign />}
          />
          <Route
            path="/campaigns/vouchers-and-promocode-campaign"
            element={<VoucherPromocode />}
          />
          {/* comment */}
        </Route>
      </Routes>
    </ThemeProvider>
  );
};

export default AdminRoutes;
