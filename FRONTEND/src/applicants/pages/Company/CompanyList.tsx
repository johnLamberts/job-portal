import {
  memo,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

// Icons
import { RefreshCwOff, ServerCrash } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

// Services
import { _hiringCompanyService } from "@/services/applicant/HiringCompanyService";
import { IHiringCompaniesResponse } from "@/models/applicantModels/IHiringCompanies";

// Interfaces
import { IHIringCompanyQueryParams } from "@/models/applicantModels/queryModels/IHiringCompanyQueryModel";

// Components
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

import SearchInput from "./components/SearchInput";
import { Spinner } from "@/components/ui/spinner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import useMediaQuery from "@/hooks/use-media-query";
import CompanyDetailsDrawer from "./components/CompanyDetailsDrawer";
import PaginatedLinks from "@/components/PaginatedLinks/PaginatedLinks";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import MembershipBadge from "@/components/MembershipBadges/MembershipBadge";
import CompanyCardSkeleton from "./components/CompanyCardSkeleton";
import CompanyDetail from "./components/CompanyDetails";
import { useTranslation } from "@/provider/translation-provider";
// Lazy loaded components

type Props = {};

// const CompanyList = (props: Props) => {
//   const [queryParams, setQueryParams] = useState<IHIringCompanyQueryParams>({
//     companyName: "",
//     industry: "",
//     countryCity: [],
//     pageNumber: 1,
//     pageSize: 10,
//     sortBy: "",
//     sortOrder: "asc",
//   });

//   const [totalPages, setTotalPages] = useState<number>(0);

//   const [pageNum, setPageNum] = useState<number>(1);

//   const { id } = useParams<{ id?: string }>();

//   const [isSheetPreviewOpen, setIsSheetPreviewOpen] = useState(false);

//   const isDesktop = useMediaQuery("(min-width: 768px)");

//   const [selectedCompany, setSelectedCompany] =
//     useState<IHiringCompaniesResponse | null>(null);

//   // This state is used for hiding the company details whenever there's no result found on the User's Search Query
//   const [isCompanyDetailsHidden, setIsCompanyDetailsHidden] = useState(false);

//   const queryClient = useQueryClient();

//   const {
//     data: hiringCompanies,
//     isLoading,
//     error,
//     isSuccess,
//   } = useQuery({
//     queryKey: ["hiringCompanies", pageNum],
//     queryFn: () =>
//       _hiringCompanyService.getAllHiringCompanies({
//         ...queryParams,
//         pageNumber: pageNum,
//       }),
//     placeholderData: (prev) => prev,
//     // refetchOnWindowFocus: false,
//     // staleTime: 1000 * 60 * 5,
//   });

//   useEffect(() => {
//     if (hiringCompanies) {
//       console.log(hiringCompanies);
//       setTotalPages(hiringCompanies.totalPages);
//       if (hiringCompanies.items.length == 0) {
//         setIsCompanyDetailsHidden(true);
//       } else {
//         setIsCompanyDetailsHidden(false);
//       }
//     }
//   }, [hiringCompanies]);

//   const {
//     data: companyDetails,
//     isLoading: isCompanyDetailsLoading,
//     error: errorCompanyDetails,
//   } = useQuery({
//     queryKey: ["companyDetails", id],
//     queryFn: () => _hiringCompanyService.getCompanyDetailsById(id),
//     enabled: id != undefined,
//     refetchOnWindowFocus: false,
//     staleTime: 1000 * 60 * 5,
//   });

//   useEffect(() => {
//     if (companyDetails) {
//       console.log(companyDetails);
//       setSelectedCompany(companyDetails);
//       isDesktop ? setIsSheetPreviewOpen(false) : setIsSheetPreviewOpen(true);
//     }

//   }, [companyDetails]);

//   const viewportRef = useRef<HTMLDivElement>(null);

//   const navigate = useNavigate();

//   const handleSelectCompany = useCallback((selectedCompany: IHiringCompaniesResponse) => {
//     //Handle URL change
//     navigate(`/companies/${selectedCompany.companyId}`);
//     if (selectedCompany.companyId == id) {
//       setIsSheetPreviewOpen(true);
//     }

//   }, [navigate]);

//   const handleFilterChange = (updatedQuery: IHIringCompanyQueryParams) => {
//     setQueryParams(updatedQuery);
//   };

//   const handleSearch = async () => {
//     await queryClient.invalidateQueries({
//       queryKey: ["hiringCompanies"],
//     });
//   };

//   const handleClearFilter = async () => {
//     setQueryParams({
//       companyName: "",
//       industry: "",
//       countryCity: [],
//       pageNumber: 1,
//       pageSize: 10,
//       sortBy: "",
//       sortOrder: "asc",
//     });
//     await queryClient.invalidateQueries({
//       queryKey: ["hiringCompanies"],
//     });
//   };

//   const handlePageChange = (selectedPageNum: number) => {
//     setPageNum(selectedPageNum);
//     if (viewportRef !== null && viewportRef.current !== null) {
//       viewportRef.current.scrollTop = 0;
//     }
//   };

//   const handleNextPage = () => {
//     setPageNum((page) => page + 1);
//     if (viewportRef !== null && viewportRef.current !== null) {
//       viewportRef.current.scrollTop = 0;
//     }
//   };

//   const handlePreviousPage = () => {
//     setPageNum((page) => page - 1);
//     if (viewportRef !== null && viewportRef.current !== null) {
//       viewportRef.current.scrollTop = 0;
//     }
//   };

//   return (
//     <>
//       <div className="py-3 space-y-3">
//         <section className="flex justify-center">
//           <SearchInput
//             categoryType={"companies"}
//             queryFilters={queryParams}
//             onSearch={handleSearch}
//             onChangeFilterInputs={handleFilterChange}
//             onClearFilter={handleClearFilter}
//             isQueryLoading={isLoading}
//           />
//         </section>

//         <div className="grid md:grid-cols-company-page-grid gap-7 bg-background">
//           {/* Left Panel */}
//           <section className="pr-0 md:pl-0 pl-5 ">
//             <div className="flex justify-between items-end pr-5 border-border mb-5">
//               <h3 className="text-xl font-bold ">Explore Companies</h3>
//               <div className="text-muted-foreground font-semibold text-sm italic"></div>
//             </div>
//             <ScrollArea
//               className="pr-5 rounded"
//               data-state="visible"
//               viewportRef={viewportRef}
//             >
//               <div className="max-h-[calc(100vh-350px)]">
//                 {/* Render this if fetching company list is loading */}
//                 {isLoading && (
//                   <div className="flex justify-center items-center">
//                     Loading <Spinner />
//                   </div>
//                 )}

//                 {/* Render this if an error occured while fetching company list  */}
//                 {error && (
//                   <div className="flex flex-col justify-center items-center">
//                     <ServerCrash className="text-destructive w-10 h-10" />
//                     <h3>{error.message}. Please try again later</h3>
//                   </div>
//                 )}

//                 {hiringCompanies && (
//                   <div className="pt-2">
//                     {hiringCompanies.items.map((company, index) => {
//                       return (
//                         <div
//                           key={index}
//                           className={`p-[2px] rounded-xl mb-4 h-fit ${selectedCompany?.companyId === company.companyId
//                             ? " bg-primary-gradient"
//                             : ""
//                             }`}
//                         >
//                           <Card
//                             key={company.companyId}
//                             className={`relative ${selectedCompany?.companyId === company.companyId
//                               ? "bg-active-card text-foreground shadow-md shadow-primary"
//                               : "bg-card hover:border-primary  hover:shadow-primary text-foreground hover:shadow-sm"
//                               }  hover:cursor-pointer transition-shadow duration-200`}
//                             onClick={() => {
//                               handleSelectCompany(company);
//                             }}
//                           >
//                             <Badge
//                               variant={"emblem"}
//                               className={cn(
//                                 company?.companyType === "Hiring Company"
//                                   ? "bg-yellow-300 text-primary"
//                                   : "bg-primary text-yellow-300",
//                                 "w-fit rounded-full text-[10px] py-1 px-2 leading-none h-fit",
//                                 "absolute -top-[10px] left-6",
//                               )}
//                             >
//                               {company?.companyType === "Hiring Company"
//                                 ? "Employer"
//                                 : company?.companyType}
//                             </Badge>
//                             <CardContent className="py-4 space-y-2">
//                               <div className="flex items-start gap-x-2">
//                                 {/* <img
//                                 // src={company.companyLogoUrl}
//                                 src={company.companyLogoUrl}
//                                 alt={`${company.companyLogoUrl}`}
//                                 className="h-6 w-6 rounded-full mr-2"
//                               /> */}
//                                 <Avatar
//                                   // style={{ width: "55px", height: "55px" }}
//                                   className="h-8 w-8 cursor-pointer relative"
//                                 >
//                                   <AvatarImage
//                                     src={company?.companyLogoUrl}
//                                     alt="@shadcn"
//                                     className="w-auto h-auto"
//                                   />
//                                   <AvatarFallback className="font-semibold text-sm">
//                                     {company.companyName
//                                       .split(" ")[0][0]
//                                       .toUpperCase()}{" "}
//                                     {company.companyName.split(" ")[1] != null
//                                       ? company.companyName
//                                         .split(" ")[1][0]
//                                         .toUpperCase()
//                                       : company.companyName
//                                         .split(" ")[0][1]
//                                         .toUpperCase()}
//                                   </AvatarFallback>
//                                 </Avatar>
//                                 <div className="space-y-1 w-full">
//                                   <CardTitle className="flex justify-between font-medium cursor-pointer">
//                                     <p className="line-clamp-2 hover:underline">
//                                       {company.companyName}
//                                     </p>
//                                     <MembershipBadge
//                                       membershipType={company.membershipType}
//                                     />
//                                   </CardTitle>
//                                   <CardDescription>
//                                     {company.companyAddress}
//                                   </CardDescription>
//                                 </div>
//                               </div>

//                               <CardDescription className="line-clamp-3">
//                                 {company.companyDetails}
//                               </CardDescription>
//                             </CardContent>

//                             <CardFooter className="flex justify-between space-y-2">
//                               <div>
//                                 <CardDescription className="text-muted-foreground">
//                                   Industry: {company.industry}
//                                 </CardDescription>
//                                 <CardDescription className="font-semibold text-muted-foreground italic">
//                                   No. of Employees: {company.companySize}
//                                 </CardDescription>
//                               </div>

//                               <Button variant="outline">View</Button>
//                             </CardFooter>
//                           </Card>
//                         </div>
//                       );
//                     })}

//                     <div className="flex justify-center items-center">
//                       <div className="flex items-center gap-x-3">
//                         <div>
//                           {queryParams.pageNumber > 1 && (
//                             <Button
//                               variant="outline"
//                               disabled={queryParams.pageNumber <= 1}
//                               onClick={handlePreviousPage}
//                             >
//                               Previous
//                             </Button>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//               </div>
//             </ScrollArea>
//             <div className="mt-2 flex justify-center">
//               {isSuccess && hiringCompanies.totalPages > 1 && (
//                 <PaginatedLinks
//                   currentPageNumber={hiringCompanies?.pageNumber}
//                   totalNumberOfPages={hiringCompanies?.totalPages}
//                   onPageChange={handlePageChange}
//                   onGoToLastPage={() =>
//                     handlePageChange(hiringCompanies.totalPages)
//                   }
//                   onGoToNextPage={handleNextPage}
//                   onGoToPrevious={handlePreviousPage}
//                   onGoToFirstPage={() => handlePageChange(1)}
//                 />
//               )}
//             </div>
//           </section>

//           {/*right panel*/}
//           <div className="md:block hidden p-[2px] bg-primary-gradient rounded-lg h-fit">
//             {isCompanyDetailsLoading && (
//               <Card className="rounded h-[calc(100vh-120px-129px)] bg-background p-4">
//                 <div className="h-full flex flex-col justify-center items-center">
//                   <div>Loading</div>
//                   <Spinner size={"large"} />
//                 </div>
//               </Card>
//             )}
//             {errorCompanyDetails && (
//               <Card className="rounded h-[calc(100vh-120px-129px)] bg-background p-4">
//                 <div className="h-full flex flex-col gap-y-3 items-center justify-center">
//                   <div className="flex flex-col items-center">
//                     <RefreshCwOff className="text-destructive w-10 h-10" />
//                     <h3 className="text-xl font-semibold">
//                       Couldn't get the details of this company. Please try again
//                       later.
//                     </h3>
//                   </div>
//                 </div>
//               </Card>
//             )}
//             {/* Render selected company details if not null && if there's a result found in the search query */}
//             {selectedCompany != null && !isCompanyDetailsHidden && (
//               <CompanyDetail
//                 selectedCompany={selectedCompany}
//                 className="rounded h-[calc(100vh-180px-69px)] bg-background p-2 relative"
//               />
//             )}
//             {(selectedCompany === null && errorCompanyDetails === null) ||
//               isCompanyDetailsHidden ? (
//               <Card className="rounded h-[calc(100vh-120px-129px)] bg-background p-4">
//                 <div className="h-full w-full flex justify-center items-center">
//                   {isCompanyDetailsHidden ? (
//                     <CardDescription>No Results Found.</CardDescription>
//                   ) : (
//                     <CardDescription>No selected company.</CardDescription>
//                   )}
//                 </div>
//                 {/* <CardHeader>
//                 <CardTitle>No Selected Company</CardTitle>
//                 <CardContent>
//                   No Selected Company
//                 </CardContent>
//                 </CardHeader> */}
//               </Card>
//             ) : null}
//           </div>
//         </div>

//         {/* For Viewing details in mobile screens */}
//         {selectedCompany && !isDesktop && (
//           <CompanyDetailsDrawer
//             isOpen={isSheetPreviewOpen}
//             onOpenChange={setIsSheetPreviewOpen}
//             selectedCompany={selectedCompany}
//           />
//         )}
//       </div>
//     </>
//   );
// };

interface CompanyCardProps {
  company: IHiringCompaniesResponse;
  isSelected: boolean;
  onSelect: (company: IHiringCompaniesResponse) => void;
}

const CompanyCard = memo(
  ({ company, isSelected, onSelect }: CompanyCardProps) => {
    const handleClick = useCallback(() => {
      onSelect(company);
    }, [company, onSelect]);

    const companyInitials = useMemo(() => {
      const words = company.companyName.split(" ");
      const firstInitial = words[0]?.[0]?.toUpperCase() || "";
      const secondInitial =
        words[1]?.[0]?.toUpperCase() || words[0]?.[1]?.toUpperCase() || "";
      return `${firstInitial}${secondInitial}`;
    }, [company.companyName]);

    return (
      <div
        className={`p-[2px] rounded-xl mb-4 h-fit ${isSelected ? "bg-primary-gradient" : ""
          }`}
      >
        <Card
          className={`relative ${isSelected
            ? "bg-active-card text-foreground shadow-md shadow-primary"
            : "bg-card hover:border-primary hover:shadow-primary text-foreground hover:shadow-sm"
            } hover:cursor-pointer transition-shadow duration-200`}
          onClick={handleClick}
        >
          <Badge
            variant={"emblem"}
            className={cn(
              company?.companyType === "Hiring Company"
                ? "bg-yellow-300 text-primary"
                : "bg-primary text-yellow-300",
              "w-fit rounded-full text-[10px] py-1 px-2 leading-none h-fit",
              "absolute -top-[10px] left-6"
            )}
          >
            {company?.companyType === "Hiring Company"
              ? "Employer"
              : company?.companyType}
          </Badge>

          <CardContent className="py-4 space-y-2">
            <div className="flex items-start gap-x-2">
              <Avatar className="h-8 w-8 cursor-pointer relative">
                <AvatarImage
                  src={company?.companyLogoUrl}
                  alt={company.companyName}
                  className="w-auto h-auto"
                  loading="lazy"
                />
                <AvatarFallback className="font-semibold text-sm">
                  {companyInitials}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1 w-full">
                <CardTitle className="flex justify-between font-medium cursor-pointer">
                  <p className="line-clamp-2 hover:underline">
                    {company.companyName}
                  </p>
                  <MembershipBadge membershipType={company.membershipType} />
                </CardTitle>
                <CardDescription>{company.companyAddress}</CardDescription>
              </div>
            </div>

            <CardDescription className="line-clamp-3">
              <div
                className="w-[90%] space-y-3 text-muted-foreground whitespace-pre-wrap break-words prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{
                  __html: company?.companyDetails as any,
                }}
              />
            </CardDescription>
          </CardContent>

          <CardFooter className="flex justify-between space-y-2">
            <div>
              <CardDescription className="text-muted-foreground">
                Industry: {company.industry}
              </CardDescription>
              <CardDescription className="font-semibold text-muted-foreground italic">
                No. of Employees: {company.companySize}
              </CardDescription>
            </div>

            <Button variant="outline">View</Button>
          </CardFooter>
        </Card>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison for memo
    return (
      prevProps.company.companyId === nextProps.company.companyId &&
      prevProps.isSelected === nextProps.isSelected
    );
  }
);

CompanyCard.displayName = "CompanyCard";

const CompanyList = () => {
  const [queryParams, setQueryParams] = useState<IHIringCompanyQueryParams>({
    companyName: "",
    industry: "",
    countryCity: [],
    pageNumber: 1,
    pageSize: 10,
    sortBy: "",
    sortOrder: "asc",
  });

  const [pageNum, setPageNum] = useState<number>(1);
  const { id } = useParams<{ id?: string }>();
  const [isSheetPreviewOpen, setIsSheetPreviewOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [selectedCompany, setSelectedCompany] =
    useState<IHiringCompaniesResponse | null>(null);

  const queryClient = useQueryClient();
  const viewportRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const {
    data: hiringCompanies,
    isLoading,
    error,
    isSuccess,
    isFetching,
  } = useQuery({
    queryKey: ["hiringCompanies", queryParams, pageNum],
    queryFn: () =>
      _hiringCompanyService.getAllHiringCompanies({
        ...queryParams,
        pageNumber: pageNum,
      }),
    placeholderData: (prev) => prev,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  const {
    data: companyDetails,
    isLoading: isCompanyDetailsLoading,
    error: errorCompanyDetails,
  } = useQuery({
    queryKey: ["companyDetails", id],
    queryFn: () => _hiringCompanyService.getCompanyDetailsById(id),
    enabled: !!id,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });


  const isCompanyDetailsHidden = useMemo(() => {
    return hiringCompanies?.items.length === 0;
  }, [hiringCompanies?.items.length]);

  const totalPages = useMemo(() => {
    return hiringCompanies?.totalPages || 0;
  }, [hiringCompanies?.totalPages]);



  useEffect(() => {
    if (companyDetails) {
      setSelectedCompany(companyDetails);
      if (!isDesktop) {
        setIsSheetPreviewOpen(true);
      }
    }
  }, [companyDetails, isDesktop]);

  // Prefetch next page for better UX
  useEffect(() => {
    if (hiringCompanies && pageNum < hiringCompanies.totalPages) {
      queryClient.prefetchQuery({
        queryKey: ["hiringCompanies", queryParams, pageNum + 1],
        queryFn: () =>
          _hiringCompanyService.getAllHiringCompanies({
            ...queryParams,
            pageNumber: pageNum + 1,
          }),
        staleTime: 1000 * 60 * 5,
      });
    }
  }, [hiringCompanies, pageNum, queryParams, queryClient]);

  const handleSelectCompany = useCallback(
    (selectedCompany: IHiringCompaniesResponse) => {
      navigate(`/companies/${selectedCompany.companyId}`);
      if (selectedCompany.companyId === id && !isDesktop) {
        setIsSheetPreviewOpen(true);
      }
    },
    [navigate, id, isDesktop]
  );

  const handleFilterChange = useCallback(
    (updatedQuery: IHIringCompanyQueryParams) => {
      setQueryParams(updatedQuery);
      setPageNum(1); // Reset to first page on filter change
    },
    []
  );

  const handleSearch = useCallback(async () => {
    setPageNum(1);
    await queryClient.invalidateQueries({
      queryKey: ["hiringCompanies"],
    });
  }, [queryClient]);

  const handleClearFilter = useCallback(async () => {
    setQueryParams({
      companyName: "",
      industry: "",
      countryCity: [],
      pageNumber: 1,
      pageSize: 10,
      sortBy: "",
      sortOrder: "asc",
    });
    setPageNum(1);
    await queryClient.invalidateQueries({
      queryKey: ["hiringCompanies"],
    });
  }, [queryClient]);

  const scrollToTop = useCallback(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = 0;
    }
  }, []);

  const handlePageChange = useCallback(
    (selectedPageNum: number) => {
      setPageNum(selectedPageNum);
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleNextPage = useCallback(() => {
    setPageNum((page) => page + 1);
    scrollToTop();
  }, [scrollToTop]);

  const handlePreviousPage = useCallback(() => {
    setPageNum((page) => page - 1);
    scrollToTop();
  }, [scrollToTop]);

  const { t } = useTranslation();
  return (
    <div className="py-3 space-y-3">
      <section className="flex justify-center">
        <SearchInput
          categoryType={"companies"}
          queryFilters={queryParams}
          onSearch={handleSearch}
          onChangeFilterInputs={handleFilterChange}
          onClearFilter={handleClearFilter}
          isQueryLoading={isLoading || isFetching}
        />
      </section>

      <div className="grid md:grid-cols-company-page-grid gap-7 bg-background">
        {/* Left Panel - Company List */}
        <section className="pr-0 md:pl-0 pl-5">
          <div className="flex justify-between items-end pr-5 border-border mb-5">
            <h3 className="text-xl font-bold">{t("hiringCompanies.exploreCompanies")}</h3>
          </div>

          <ScrollArea
            className="pr-5 rounded"
            data-state="visible"
            viewportRef={viewportRef}
          >
            <div className="max-h-[calc(100vh-350px)]">
              {/* Loading State */}
              {isLoading && (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <CompanyCardSkeleton key={i} />
                  ))}
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="flex flex-col justify-center items-center py-10">
                  <ServerCrash className="text-destructive w-10 h-10 mb-2" />
                  <h3 className="text-center">
                    {error.message}. Please try again later
                  </h3>
                </div>
              )}

              {/* Company List */}
              {hiringCompanies && !isLoading && (
                <div className="pt-2">
                  {hiringCompanies.items.map((company, index) => (
                    <CompanyCard
                      key={`company-${company.companyId}-${index}`}
                      company={company}
                      isSelected={
                        selectedCompany?.companyId === company.companyId
                      }
                      onSelect={handleSelectCompany}
                    />
                  ))}

                  {/* Show loading indicator while fetching next page */}
                  {isFetching && !isLoading && (
                    <div className="flex justify-center items-center py-4">
                      <Spinner size="small" />
                      <span className="ml-2 text-sm text-muted-foreground">
                        Loading...
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Pagination */}
          <div className="mt-2 flex justify-center">
            <div className="mt-2 flex justify-center">
              {isSuccess && totalPages > 1 && hiringCompanies && (
                <PaginatedLinks
                  currentPageNumber={hiringCompanies.pageNumber} // Use API response page number
                  totalNumberOfPages={totalPages}
                  onPageChange={handlePageChange}
                  onGoToLastPage={() => handlePageChange(totalPages)}
                  onGoToNextPage={handleNextPage}
                  onGoToPrevious={handlePreviousPage}
                  onGoToFirstPage={() => handlePageChange(1)}
                />
              )}
            </div>
          </div>
        </section>

        {/* Right Panel - Company Details */}
        <div className="md:block hidden p-[2px] bg-primary-gradient rounded-lg h-fit">
          {isCompanyDetailsLoading && (
            <Card className="rounded h-[calc(100vh-120px-129px)] bg-background p-4">
              <div className="h-full flex flex-col justify-center items-center">
                <Spinner size={"large"} />
                <div className="mt-2">Loading company details...</div>
              </div>
            </Card>
          )}

          {errorCompanyDetails && (
            <Card className="rounded h-[calc(100vh-120px-129px)] bg-background p-4">
              <div className="h-full flex flex-col gap-y-3 items-center justify-center">
                <RefreshCwOff className="text-destructive w-10 h-10" />
                <h3 className="text-xl font-semibold text-center">
                  Couldn't get the details of this company. Please try again
                  later.
                </h3>
              </div>
            </Card>
          )}

          {selectedCompany &&
            !isCompanyDetailsHidden &&
            !isCompanyDetailsLoading && (
              <Suspense
                fallback={
                  <Card className="rounded h-[calc(100vh-120px-129px)] bg-background p-4">
                    <div className="h-full flex justify-center items-center">
                      <Spinner size="large" />
                    </div>
                  </Card>
                }
              >
                <CompanyDetail
                  selectedCompany={selectedCompany}
                  className="rounded h-[calc(100vh-180px-69px)] bg-background p-2 relative"
                />
              </Suspense>
            )}

          {((selectedCompany === null && errorCompanyDetails === null) ||
            isCompanyDetailsHidden) && (
              <Card className="rounded h-[calc(100vh-120px-129px)] bg-background p-4">
                <div className="h-full w-full flex justify-center items-center">
                  <CardDescription>
                    {isCompanyDetailsHidden
                      ? "No Results Found."
                      : <>{t("hiringCompanies.noSelectedCompany")}</>}
                  </CardDescription>
                </div>
              </Card>
            )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {selectedCompany && !isDesktop && (
        <CompanyDetailsDrawer
          isOpen={isSheetPreviewOpen}
          onOpenChange={setIsSheetPreviewOpen}
          selectedCompany={selectedCompany}
        />
      )}
    </div>
  );
};

export default CompanyList;
