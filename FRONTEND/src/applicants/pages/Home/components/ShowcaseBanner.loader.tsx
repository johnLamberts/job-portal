// Create this file: src/applicants/pages/Company/components/CompanyProfileSkeleton.tsx

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { memo } from "react";

const BannerSkeleton = memo(() => (
  <div className="p-[3px] rounded-lg mb-4">
    <div className="bg-card h-[800px] p-5 border border-border rounded-md">
      <Skeleton className="h-6 w-48 mb-5" />
      <div className="flex items-center justify-center shadow-lg rounded-md border-2 border-primary">
        <Skeleton className="h-[700px] w-full rounded" />
      </div>
    </div>
  </div>
));
BannerSkeleton.displayName = "BannerSkeleton";

const CompanyDetailsSkeleton = memo(() => (
  <Card className="rounded h-[calc(100vh-129px)] bg-background p-6">
    <div className="space-y-6">
      {/* Company Header */}
      <div className="flex items-start gap-4">
        <Skeleton className="h-20 w-20 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>

      {/* Company Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Skeleton className="h-16 w-full rounded" />
        <Skeleton className="h-16 w-full rounded" />
        <Skeleton className="h-16 w-full rounded" />
      </div>

      {/* About Section */}
      <div className="space-y-3">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>

      {/* Contact Info */}
      <div className="space-y-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-4 w-48" />
      </div>

      {/* Social Links */}
      <div className="flex gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-10 w-10 rounded-full" />
      </div>
    </div>
  </Card>
));
CompanyDetailsSkeleton.displayName = "CompanyDetailsSkeleton";

export const CompanyProfileSkeleton = memo(() => {
  return (
    <div className="grid md:grid-cols-company-page-grid grid-cols-1 h-[calc(100vh-85px-129px)] gap-2 bg-background mt-3">
      <BannerSkeleton />
      <CompanyDetailsSkeleton />
    </div>
  );
});

CompanyProfileSkeleton.displayName = "CompanyProfileSkeleton";

export default CompanyProfileSkeleton;
