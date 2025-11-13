// import { _hiringCompanyService } from "@/services/applicant/HiringCompanyService";
// import { useQuery, useQueryClient } from "@tanstack/react-query";

// export function useCompanyList() {
//     const queryClient = useQueryClient();

//     const {
//         data: hiringCompanies,
//         isLoading,
//         error,
//         isSuccess} = useQuery({
//         queryKey: ['hiringCompanies'],
//         queryFn: () => {
//             _hiringCompanyService.getAllHiringCompanies()
//         }
//     })
// }