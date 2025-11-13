import { getApplicantCount } from "@/services/admin/applicant/applicant-service";
import { useQuery } from "@tanstack/react-query";

export const useApplicantCount = (status: string) => {
  return useQuery({
    queryKey: ["applicantCount", status],
    queryFn: () => getApplicantCount(status),
    enabled: !!status,
  });
};
