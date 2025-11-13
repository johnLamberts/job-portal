// Route Guard
import ProtectedRoute from "@/components/RouteGuard/ProtectedRoute";
import RedirectIfAuthenticated from "@/components/RouteGuard/RedirectIfAuthenticated";

import { ComponentType, lazy, memo, Suspense, useMemo } from "react";
import { ApplicantLoader } from "../shared/ApplicantLoader";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Route, Routes } from "react-router-dom";
import MainLayout from "../shared/MainLayout";
import HomeLayout from "../layouts/HomeLayout";
import AdvertiseWithUs from "../pages/AdvertiseWithUs/AdvertiseWithUs";
import ApplicantGuideline from "../pages/ApplicantGuideline/ApplicantGuideline";
import CompanyLayout from "../layouts/CompanyFeaturedLayout";
import JobLayout from "../layouts/JobLayout";
import MessageLayout from "../layouts/MessageLayout";
import ProfileLayout from "../layouts/ProfileLayout";
import CompanyList from "../pages/Company/CompanyList";
import Jobs from "../pages/Jobs/Jobs";
//import CompanyProfileSkeleton from "../pages/Home/components/ShowcaseBanner.loader";
import ScrollToTop from "@/components/ScrollToTop";

// Lazy load everything else with route-based code splitting
const Home = lazy(() => import("../pages/Home/Home"));
const Dashboard = lazy(() => import("../pages/Dashboard/Dashboard"));

// Group related lazy imports to reduce bundle size
const BlogRoutes = lazy(() => import("./BlogRoutes"));
const AuthRoutes = lazy(() => import("./AuthRoutes"));
const JobManagementRoutes = lazy(() => import("./JobRoutes"));
const CompanyRoutes = lazy(() => import("./CompanyRoutes"));
const ProfileRoutes = lazy(() => import("./ProfileRoutes"));

// Lazy load less frequently accessed pages
const Announcements = lazy(
  () => import("../pages/Announcements/Announcements")
);
const Services = lazy(() => import("../pages/Services/Services"));
const Scouting = lazy(() => import("../pages/Scouting/Scouting"));
const Messages = lazy(() => import("../pages/Message/Messages"));

interface ProtectedLazyRouteProps {
  component: ComponentType;
  isAuthenticated: boolean;
  userRole: Record<string, any> | any;
  allowedRoles: string[];
  redirectToPath: string;
}

const ProtectedLazyRoute = memo(
  ({
    component: Component,
    isAuthenticated,
    userRole,
    allowedRoles,
    redirectToPath,
  }: ProtectedLazyRouteProps) => (
    <ProtectedRoute
      isAuthenticated={isAuthenticated}
      userRole={userRole}
      allowedRoles={allowedRoles}
      redirectToPath={redirectToPath}
    >
      <Suspense fallback={<ApplicantLoader />}>
        <Component />
      </Suspense>
    </ProtectedRoute>
  )
);

ProtectedLazyRoute.displayName = "ProtectedLazyRoute";

const ApplicantRoutes = () => {
  const loginToken = useSelector((state: RootState) => state.auth.accessToken);
  const userRole = useSelector((state: RootState) => state.auth.role) || "";

  // Memoize auth state to prevent unnecessary re-renders
  const authState = useMemo(
    () => ({
      isAuthenticated: !!loginToken,
      userRole,
    }),
    [loginToken, userRole]
  );

  return (
    <>
           <ScrollToTop />
    <Routes>
           <Route element={<MainLayout />}>
        <Route element={<HomeLayout />}>
          {/* Critical Routes - Loaded immediately */}
          <Route
            path="/"
            element={
              <Suspense fallback={<ApplicantLoader />}>
                <Home />
              </Suspense>
            }
          />

          {/* Dashboard - High priority for authenticated users */}
          <Route
            path="/dashboard"
            element={
              <ProtectedLazyRoute
                component={Dashboard}
                isAuthenticated={authState.isAuthenticated}
                userRole={authState.userRole}
                allowedRoles={["Applicant"]}
                redirectToPath="/applicant/dashboard"
              />
            }
          />

          {/* Auth Routes - Grouped together */}
          <Route
            path="/forgot-password"
            element={
              <Suspense fallback={<ApplicantLoader />}>
                <AuthRoutes type="forget" />
              </Suspense>
            }
          />

          <Route
            path="/reset-password"
            element={
              <Suspense fallback={<ApplicantLoader />}>
                <AuthRoutes type="reset" />
              </Suspense>
            }
          />

          <Route
            path="/account-verification"
            element={
              <Suspense fallback={<ApplicantLoader />}>
                <AuthRoutes type="verification" />
              </Suspense>
            }
          />

          {/* Static Pages - Can be eager loaded (small size) */}
          <Route path="/applicant-guideline" element={<ApplicantGuideline />} />
          <Route path="/advertise-with-us" element={<AdvertiseWithUs />} />

          {/* Blog Routes - Grouped in separate bundle */}
          <Route
            path="/blog/*"
            element={
              <Suspense fallback={<ApplicantLoader />}>
                <BlogRoutes />
              </Suspense>
            }
          />

          {/* Less frequently accessed routes */}
          <Route
            path="/services"
            element={
              <Suspense fallback={<ApplicantLoader />}>
                <RedirectIfAuthenticated
                  isAuthenticated={authState.isAuthenticated}
                  role={authState.userRole}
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

        {/* Job Routes - Separate layout with grouped routes */}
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
              <ProtectedLazyRoute
                component={() => <JobManagementRoutes type="saved" />}
                isAuthenticated={authState.isAuthenticated}
                userRole={authState.userRole}
                allowedRoles={["Applicant"]}
                redirectToPath="/"
              />
            }
          />

          <Route
            path="/applied-jobs"
            element={
              <ProtectedLazyRoute
                component={() => <JobManagementRoutes type="applied" />}
                isAuthenticated={authState.isAuthenticated}
                userRole={authState.userRole}
                allowedRoles={["Applicant"]}
                redirectToPath="/"
              />
            }
          />
        </Route>

        {/* Company Routes */}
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
                <CompanyRoutes type="profile" />
              </Suspense>
            }
          />

          <Route
            path="/featured-companies/:id/featured-banner/:bannerId"
            element={
              <Suspense fallback={<div></div>}>
                <CompanyRoutes type="banner" />
              </Suspense>
            }
          />
        </Route>

        {/* Message Routes */}
        <Route element={<MessageLayout />}>
          <Route
            path="/messages"
            element={
              <ProtectedLazyRoute
                component={Messages}
                isAuthenticated={authState.isAuthenticated}
                userRole={authState.userRole}
                allowedRoles={["Applicant"]}
                redirectToPath="/"
              />
            }
          />
        </Route>

        {/* Profile Routes - Grouped together */}
        <Route element={<ProfileLayout />}>
          <Route
            path="/profile"
            element={
              <ProtectedLazyRoute
                component={() => <ProfileRoutes type="profile" />}
                isAuthenticated={authState.isAuthenticated}
                userRole={authState.userRole}
                allowedRoles={["Applicant"]}
                redirectToPath="/"
              />
            }
          />

          <Route
            path="/preferences"
            element={
              <ProtectedLazyRoute
                component={() => <ProfileRoutes type="preferences" />}
                isAuthenticated={authState.isAuthenticated}
                userRole={authState.userRole}
                allowedRoles={["Applicant"]}
                redirectToPath="/"
              />
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedLazyRoute
                component={() => <ProfileRoutes type="settings" />}
                isAuthenticated={authState.isAuthenticated}
                userRole={authState.userRole}
                allowedRoles={["Applicant"]}
                redirectToPath="/"
              />
            }
          />
        </Route>
      </Route>
    </Routes>

    </>

  );
};

export default memo(ApplicantRoutes);
