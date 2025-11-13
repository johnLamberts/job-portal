import { Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { lazy, Suspense } from "react";

// Layouts
import CompanyLayout from "./layouts/CompanyFeaturedLayout";
import HomeLayout from "./layouts/HomeLayout";
import JobLayout from "./layouts/JobLayout";
import MessageLayout from "./layouts/MessageLayout";
import ProfileLayout from "./layouts/ProfileLayout";

// Route Guards
import ProtectedRoute from "@/components/RouteGuard/ProtectedRoute";
import RedirectIfAuthenticated from "@/components/RouteGuard/RedirectIfAuthenticated";
import MainLayout from "./shared/MainLayout";
import ApplicantGuideline from "./pages/ApplicantGuideline/ApplicantGuideline";
import AdvertiseWithUs from "./pages/AdvertiseWithUs/AdvertiseWithUs";
import BlogLayout from "./pages/Blog/BlogLayout";
import BlogArticle from "./pages/Blog/BlogArticle";
import BlogCategory from "./pages/Blog/BlogCategory";
import AllBlog from "./pages/Blog/AllBlog";
import BlogSearchResult from "./pages/Blog/BlogSearchResult";
import { ApplicantLoader } from "./shared/ApplicantLoader";
// import ScrollToTop from "@/components/ScrollToTop";
import CompanyRoutes from "./routes/CompanyRoutes";
import ScrollToTop from "@/components/ScrollToTop";

//Pages
const Home = lazy(() => import("./pages/Home/Home"));
const Announcements = lazy(() => import("./pages/Announcements/Announcements"));
const AppliedJobs = lazy(() => import("./pages/AppliedJobs/AppliedJobs"));
const CompanyFeaturedProfile = lazy(
  () => import("./pages/Company/CompanyFeaturedProfile")
);
const CompanyList = lazy(() => import("./pages/Company/CompanyList"));
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard"));
const AccountVerification = lazy(
  () => import("./pages/AccountVerification/AccountVerification")
);
const ForgotPassword = lazy(
  () => import("./pages/ForgotPassword/ForgotPassword")
);
const ResetPassword = lazy(() => import("./pages/ResetPassword/ResetPassword"));

const Jobs = lazy(() => import("./pages/Jobs/Jobs"));
const Messages = lazy(() => import("./pages/Message/Messages"));
const Profile = lazy(() => import("./pages/Profile/Profile"));
const SavedJobs = lazy(() => import("./pages/SavedJobs/SavedJobs"));
const Services = lazy(() => import("./pages/Services/Services"));
const Settings = lazy(() => import("./pages/Settings/Settings"));
const Scouting = lazy(() => import("./pages/Scouting/Scouting"));
const WorkPreference = lazy(
  () => import("./pages/WorkPreferences/WorkPreference")
);

const applicantRoutes = [
  // ---------- HOME ----------
  { pageIndex: "Home", path: "/", element: <Home /> },
  { pageIndex: "Dashboard", path: "/dashboard", element: <Dashboard /> },

  // ---------- ACCOUNT ----------
  {
    pageIndex: "AccountVerification",
    path: "/account-verification",
    element: <AccountVerification />,
  },

  // ---------- SERVICES & ANNOUNCEMENTS ----------
  { pageIndex: "Services", path: "/services", element: <Services /> },
  {
    pageIndex: "Announcements",
    path: "/announcements",
    element: <Announcements />,
  },

  // ---------- JOBS ----------
  { pageIndex: "Jobs", path: "/jobs/:id?", element: <Jobs /> },
  {
    pageIndex: "SavedJobs",
    path: "/saved-jobs/:id?",
    element: <SavedJobs />,
  },
  {
    pageIndex: "AppliedJobs",
    path: "/applied-jobs",
    element: <AppliedJobs />,
  },

  // ---------- COMPANIES ----------
  {
    pageIndex: "CompanyList",
    path: "/companies/:id?",
    element: <CompanyList />,
  },
  {
    pageIndex: "CompanyFeaturedProfile",
    path: "/featured-companies/:id",
    element: <CompanyFeaturedProfile />,
  },
  {
    pageIndex: "CompanyFeaturedBanner",
    path: "/featured-companies/:id/featured-banner/:bannerId",
    element: <CompanyFeaturedProfile />,
  },
  // ---------- MESSAGES ----------
  { pageIndex: "Messages", path: "/messages", element: <Messages /> },

  // ---------- PROFILE ----------
  { pageIndex: "Profile", path: "/profile", element: <Profile /> },
  {
    pageIndex: "WorkPreference",
    path: "/preferences",
    element: <WorkPreference />,
  },
  { pageIndex: "Settings", path: "/settings", element: <Settings /> },
];

const ApplicantRoutes = () => {
  const loginToken = useSelector((state: RootState) => state.auth.accessToken);

  const isAuthenticated = loginToken ? true : false;
  const userRole = useSelector((state: RootState) => state.auth.role) || "";

  return (
    <>

      <Routes>
        <Route element={<MainLayout />}>
          <Route element={<HomeLayout />}>
            <Route
              path="/"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <Home />
                </Suspense>
              }
            />

            <Route
              path="/dashboard"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <ProtectedRoute
                    isAuthenticated={isAuthenticated}
                    userRole={userRole}
                    allowedRoles={["Applicant"]}
                    redirectToPath={"/applicant/dashboard"}
                  >
                    <Dashboard />
                  </ProtectedRoute>
                </Suspense>
              }
            />

            <Route
              path="/forgot-password"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <ForgotPassword />
                </Suspense>
              }
            />

            <Route
              path="/reset-password"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <ResetPassword />
                </Suspense>
              }
            />

            <Route
              path="/account-verification"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <AccountVerification />
                </Suspense>
              }
            />
            <Route
              path="/applicant-guideline"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <ApplicantGuideline />
                </Suspense>
              }
            />
            <Route path="/blog" element={<BlogLayout />}>
              <Route
                path="/blog/"
                element={
                  <Suspense fallback={<ApplicantLoader />}>
                    <AllBlog />
                  </Suspense>
                }
              />
              <Route
                path="/blog/:country"
                element={
                  <Suspense fallback={<ApplicantLoader />}>
                    <AllBlog />
                  </Suspense>
                }
              />
              <Route
                path="/blog/:country/:category"
                element={
                  <Suspense fallback={<ApplicantLoader />}>
                    <BlogCategory />
                  </Suspense>
                }
              />
              <Route
                path="/blog/search/:searchVal"
                element={
                  <Suspense fallback={<ApplicantLoader />}>
                    <BlogSearchResult />
                  </Suspense>
                }
              />
              <Route
                path="/blog/:country/:category/:articleId"
                element={
                  <Suspense fallback={<ApplicantLoader />}>
                    <BlogArticle />
                  </Suspense>
                }
              />
            </Route>
            <Route
              path="/advertise-with-us"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <AdvertiseWithUs />
                </Suspense>
              }
            />
            <Route
              path="/services"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <RedirectIfAuthenticated
                    isAuthenticated={isAuthenticated}
                    role={userRole}
                  >
                    <Services />
                  </RedirectIfAuthenticated>
                </Suspense>
              }
            />
            <Route
              path="/scout"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <Scouting />
                </Suspense>
              }
            />
            <Route
              path="/announcements"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <Announcements />
                </Suspense>
              }
            />
          </Route>
          <Route element={<JobLayout />}>
            <Route
              path="/jobs/:id?"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <Jobs />
                </Suspense>
              }
            />
            <Route
              path="/saved-jobs/:id?"
              element={
                <ProtectedRoute
                  isAuthenticated={isAuthenticated}
                  userRole={userRole}
                  allowedRoles={["Applicant"]}
                  redirectToPath={"/"}
                >
                  <Suspense fallback={<ApplicantLoader />}>
                    <SavedJobs />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route
              path="/applied-jobs"
              element={
                <ProtectedRoute
                  isAuthenticated={isAuthenticated}
                  userRole={userRole}
                  allowedRoles={["Applicant"]}
                  redirectToPath={"/"}
                >
                  <Suspense fallback={<ApplicantLoader />}>
                    <AppliedJobs />
                  </Suspense>
                </ProtectedRoute>
              }
            />
          </Route>

          <Route element={<CompanyLayout />}>
            <Route
              path="/companies/:id?"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <CompanyList />
                </Suspense>
              }
            />
            <Route
              path="/featured-companies/:id"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <CompanyRoutes />
                </Suspense>
              }
            />

            <Route
              path="/featured-companies/:id/featured-banner/:bannerId"
              element={
                <Suspense fallback={<ApplicantLoader />}>
                  <CompanyFeaturedProfile />
                </Suspense>
              }
            />
          </Route>

          <Route element={<MessageLayout />}>
            <Route
              path="/messages"
              element={
                <ProtectedRoute
                  isAuthenticated={isAuthenticated}
                  userRole={userRole}
                  allowedRoles={["Applicant"]}
                  redirectToPath={"/"}
                >
                  <Suspense fallback={<ApplicantLoader />}>
                    <Messages />
                  </Suspense>
                </ProtectedRoute>
              }
            />
          </Route>

          <Route element={<ProfileLayout />}>
            <Route
              path="/profile"
              element={
                <ProtectedRoute
                  isAuthenticated={isAuthenticated}
                  userRole={userRole}
                  allowedRoles={["Applicant"]}
                  redirectToPath={"/"}
                >
                  <Suspense fallback={<ApplicantLoader />}>
                    <Profile />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route
              path="/preferences"
              element={
                <ProtectedRoute
                  isAuthenticated={isAuthenticated}
                  userRole={userRole}
                  allowedRoles={["Applicant"]}
                  redirectToPath={"/"}
                >
                  <Suspense fallback={<ApplicantLoader />}>
                    <WorkPreference />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute
                  isAuthenticated={isAuthenticated}
                  userRole={userRole}
                  allowedRoles={["Applicant"]}
                  redirectToPath={"/"}
                >
                  <Suspense fallback={<ApplicantLoader />}>
                    <Settings />
                  </Suspense>
                </ProtectedRoute>
              }
            />
          </Route>
        </Route>
      </Routes>
    </>
  );
};

export default ApplicantRoutes;
