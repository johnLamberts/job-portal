import { lazy, Suspense } from "react";
import CompanyProfileSkeleton from "../pages/Home/components/ShowcaseBanner.loader";

const CompanyFeaturedProfile = lazy(() => import("../pages/Company/CompanyFeaturedProfile"));

type CompanyRoutesProps = {
  type?: "profile" | "banner";
};

const CompanyRoutes = ({ type }: CompanyRoutesProps) => {
  // Both types use the same component, but we keep this structure
  // in case they diverge in the future
   if (type === "banner") {
    return (
      <Suspense fallback={<CompanyProfileSkeleton />}>
        <CompanyFeaturedProfile />
      </Suspense>
    );
  }
};

export default CompanyRoutes;
