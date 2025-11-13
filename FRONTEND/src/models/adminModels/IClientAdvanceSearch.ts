//recruitment firms and client company na to 
export interface ClientAdvanceSearch {
    searchCompanyName: string | undefined;
    searchCountry: string | undefined;
    searchLocation: string | undefined;
    searchNoOfEmployees: string | undefined;
    searchIndustry: string | undefined;
    searchCompanyEmail: string | undefined;
    searchPhoneNumber: string | undefined;
    searchLandLine: string | undefined;
    verifiedDateFrom: Date | null;
    verifiedDateTo: Date | null;
    dateRegisteredFrom: Date | null;
    dateRegisteredTo: Date | null;
}