import { Outlet, useLocation, useParams } from "react-router-dom";
import Footer from "../Home/components/Footer";
import BlogHeader from "./Components/BlogHeader";
import BlogSideBar from "./Components/BlogSideBar";
import React, { memo, ReactNode, useMemo } from "react";
import { blogPageRouteParams } from "@/models/adminModels/IBlog";
import { useQuery } from "@tanstack/react-query";
import { getFeaturedBlog } from "@/services/common/blogService";
import { Skeleton } from "@/components/ui/skeleton";
import { FeaturedArticle } from "./Components/FeaturedArticle";


const FeaturedArticleSkeleton = memo(() => {
  return (
    <div className="my-2 px-2 sm:px-4" role="status" aria-label="Loading featured article">
      <div className="flex flex-col md:flex-row gap-4 sm:gap-6 md:gap-8 bg-green-50 p-3 sm:p-4 rounded-lg">
        <Skeleton className="w-full md:w-1/3 h-[200px] sm:h-[280px] md:h-[360px] rounded-lg" />
        <div className="flex flex-col justify-evenly w-full md:w-3/5 py-2 sm:py-3 md:py-4 space-y-3 sm:space-y-4">
          <Skeleton className="w-20 sm:w-24 md:w-28 h-6 sm:h-7 md:h-8 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-5 sm:h-6 md:h-7 w-full sm:w-4/5 md:w-3/4" />
            <Skeleton className="h-3 sm:h-4 w-32 sm:w-36 md:w-40" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 sm:h-4 w-full" />
            <Skeleton className="h-3 sm:h-4 w-full" />
            <Skeleton className="h-3 sm:h-4 w-11/12" />
            <Skeleton className="h-3 sm:h-4 w-3/4" />
          </div>
          <Skeleton className="h-8 sm:h-9 md:h-10 w-24 sm:w-28 md:w-32 rounded-md" />
        </div>
      </div>
    </div>
  );
});

FeaturedArticleSkeleton.displayName = "FeaturedArticleSkeleton";




const BlogLayout = ({ children }: { children?: ReactNode }) => {
  const { country } = useParams<blogPageRouteParams>();
  const location = useLocation();

  // Fetch featured blog with optimized caching
  const { data: featuredBlog, isSuccess, isLoading } = useQuery({
    queryKey: ["blog", "featured"],
    queryFn: getFeaturedBlog,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
  });

  // Memoize the condition to show featured article
  const shouldShowFeatured = useMemo(() => {
    return !country &&
      !location.pathname.includes("blog/search") &&
      isSuccess &&
      featuredBlog;
  }, [country, location.pathname, isSuccess, featuredBlog]);

  // Determine if we should show loading skeleton
  const shouldShowLoading = useMemo(() => {
    return isLoading &&
      !country &&
      !location.pathname.includes("blog/search");
  }, [isLoading, country, location.pathname]);

  return (
     <div className="min-h-screen flex flex-col">
      <BlogHeader />

      {/* Featured Article Section */}
      {shouldShowLoading && <FeaturedArticleSkeleton />}
      {shouldShowFeatured && <FeaturedArticle className="my-2 px-2 sm:px-4" article={featuredBlog as any} />}

      {/* Main Content Grid - Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[5fr,2fr] gap-2 sm:gap-4 flex-1 px-2 sm:px-0">
        {children}
        <BlogSideBar />
      </div>

      <Footer />
    </div>
  );
};

export default BlogLayout;
