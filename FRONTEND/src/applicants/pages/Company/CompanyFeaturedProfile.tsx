import { Card, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { useEffect, useRef, useState, useMemo, useCallback, memo } from "react";
import { useParams } from "react-router-dom";

import CompanyDetails from "./components/CompanyDetails";
import { useQuery } from "@tanstack/react-query";
import { _hiringCompanyService } from "@/services/applicant/HiringCompanyService";
import useIncrementFeatureViewCount from "./hooks/useFeaturedCompanyViews";

export interface ClientProfile {
  id: number;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  bio: string;
  servicesOffered: string[];
  subscriptionPlan: string;
  activeUntil: string;
  banners: Array<{
    url: string;
    title: string;
  }>;
  jobListings: Array<{
    jobTitle: string;
    location: string;
    jobType: string;
    postedDate: string;
    description: string;
  }>;
  socials: {
    linkedIn?: string;
    website?: string;
    twitter?: string;
  };
}

interface Company {
  id: number;
  name: string;
  industry: string;
  description: string;
  location: string;
  employeeCount: string;
  website: string;
  logoUrl: string;
  isExpired: boolean;
}

interface Job {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  salary: string;
  employmentType: string;
}

// Skeleton Components
const BannerSkeleton = () => (
  <div className="p-[3px] rounded-lg mb-4">
    <div className="bg-card h-[800px] p-5 border border-border rounded-md">
      <Skeleton className="h-6 w-48 mb-5" />
      <div className="flex items-center justify-center shadow-lg rounded-md border-2 border-primary">
        <Skeleton className="h-[700px] w-full rounded" />
      </div>
    </div>
  </div>
)
BannerSkeleton.displayName = "BannerSkeleton";

const CompanyDetailsSkeleton = () => (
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
)
CompanyDetailsSkeleton.displayName = "CompanyDetailsSkeleton";

const CompanyFeaturedProfile = () => {
  const { id: companyId, bannerId } = useParams<{ id: string; bannerId: string }>();
  
  const [viewedBanner, setViewedBanner] = useState<string>("");
  const [bannerName, setBannerName] = useState<string>("");

  const viewStartTime = useRef<number>(0);
  const hasTrackedView = useRef<boolean>(false);

  const trackViewMutation = useIncrementFeatureViewCount();

  // Fetch company details with optimized caching
  const {
    data: featuredCompany,
    isLoading,
    isSuccess,
  } = useQuery({
    queryKey: ["companyDetails", companyId],
    queryFn: () => _hiringCompanyService.getCompanyDetailsById(companyId),
    enabled: !!companyId,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  });

  // Memoize banner data to prevent unnecessary re-renders
  const bannerData = useMemo(() => {
    if (!featuredCompany || !bannerId) return null;
    
    const banner = featuredCompany.companyBanners.find(
      (b) => b.id === Number(bannerId)
    );
    
    return {
      url: banner?.bannerImageUrl || "",
      name: banner?.bannerName || "",
    };
  }, [featuredCompany, bannerId]);

  // Track view with delay and visibility check
  useEffect(() => {
    if (!bannerId || hasTrackedView.current) return;

    const timer = setTimeout(() => {
      if (!document.hidden) {
        console.log('Tracking view for banner:', bannerId);
        trackViewMutation.mutate(bannerId);
        viewStartTime.current = Date.now();
        hasTrackedView.current = true;
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [bannerId, trackViewMutation]);

  // Track engagement time
  const trackEngagement = useCallback(() => {
    if (viewStartTime.current === 0) return;
    
    const duration = Math.floor((Date.now() - viewStartTime.current) / 1000);
    console.log(`User engaged with banner for ${duration} seconds`);
  }, []);

  useEffect(() => {
    window.addEventListener('beforeunload', trackEngagement);

    return () => {
      window.removeEventListener('beforeunload', trackEngagement);
      trackEngagement();
    };
  }, [trackEngagement]);

  // Handle tab visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        const duration = Math.floor((Date.now() - viewStartTime.current) / 1000);
        console.log(`User switched tabs after ${duration} seconds`);
      } else {
        viewStartTime.current = Date.now();
        console.log('User returned to tab');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Update banner display data
  useEffect(() => {
    if (bannerData) {
      setViewedBanner(bannerData.url);
      setBannerName(bannerData.name);
    }
  }, [bannerData]);

  // Memoize loading states
  const showBannerSkeleton = isLoading;
  const showCompanySkeleton = isLoading;

  return (
    <div className="grid md:grid-cols-company-page-grid grid-cols-1 h-[calc(100vh-85px-129px)] gap-2 bg-background mt-3">
      {/* Banner Section */}
      {showBannerSkeleton ? (
        <BannerSkeleton />
      ) : (
        <div className="p-[3px] rounded-lg mb-4">
          <div className="bg-card h-[800px] p-5 border border-border rounded-md">
            <h3 className="text-lg font-medium mb-5">{bannerName}</h3>
            <div className="flex items-center justify-center shadow-lg rounded-md border-2 border-primary">
              <img
                src={viewedBanner}
                alt="featured banner"
                className="h-[700px] rounded w-auto border border-border drop-shadow-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Company Details Section */}
      {showCompanySkeleton ? (
        <CompanyDetailsSkeleton />
      ) : isSuccess && featuredCompany ? (
        <CompanyDetails
          className="rounded h-[calc(100vh-129px)] bg-background p-2 relative"
          selectedCompany={featuredCompany}
        />
      ) : (
        <Card className="rounded h-[calc(100vh-120px)] bg-background p-4">
          <div className="h-full w-full flex justify-center items-center">
            <CardDescription>No selected company.</CardDescription>
          </div>
        </Card>
      )}
    </div>
  );
};

export default memo(CompanyFeaturedProfile);
