import { _hiringCompanyService } from "@/services/applicant/HiringCompanyService";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

const DEFAULT_QUERY_PARAMS = {
    keyword: "",
    industry: "",
    pageNumber: 1,
    pageSize: 10,
    sortBy: "CreateDate",
    sortOrder: "desc",
} as const;

export const usePrefetchCompanyJobs = (companyId: string | undefined) => {
    const queryClient = useQueryClient();
    const prefetchedRef = useRef<Set<string>>(new Set());



    useEffect(() => {
        if (!companyId) return;

        // Prevent duplicate prefetches for the same company
        const cacheKey = `${companyId}-${JSON.stringify(DEFAULT_QUERY_PARAMS)}`;
        if (prefetchedRef.current.has(cacheKey)) {
            return;
        }

        // Check if data is already in cache
        const cachedData = queryClient.getQueryData([
            "postedJobs",
            DEFAULT_QUERY_PARAMS,
            companyId,
        ]);

        if (cachedData) {
            console.log('Using cached jobs for company:', companyId);
            return;
        }

        // Mark as prefetched before making the request
        prefetchedRef.current.add(cacheKey);

        queryClient.prefetchQuery({
            queryKey: ["postedJobs", DEFAULT_QUERY_PARAMS, companyId],
            queryFn: () =>
                _hiringCompanyService.getJobsByCompanyId(companyId, DEFAULT_QUERY_PARAMS as any),
            staleTime: 1000 * 60 * 5, // 5 minutes
        });

        console.log(' Prefetched jobs for company:', companyId);

    }, [companyId, queryClient]);
}
