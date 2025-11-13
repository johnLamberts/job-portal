import React, { createContext, useState, useEffect, ReactNode } from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { RootState } from "@/redux/store";

// 1️⃣ Define types for context value
interface ClientInfo {
  // Add other fields as needed
  companyId: string;
  companyName: string;
  companyForeignName: string | undefined;
  companyEmail: string;
  countryCode: string;
  phoneNumber: string;
  landline: string;
  companyAddress: string;
  companyForeignAddress: string | undefined;
  country: string;
  companyType: string;
  companySize: string;
  industry: string;
  companyDetails: string;
  companyLogoUrl: string;
  companyWebsite: string; //added jc 20250310
  companyBackgroundImgUrl: string;
  membershipLogoToShowcase: string | null;
  verificationStatus: boolean;
  membershipType: string | null;
  dateVerified: string;
  dateRegistered: string;
}

interface MembershipContextType {
  membership: string;
  clientInfo: ClientInfo | null;
  setMembership: React.Dispatch<React.SetStateAction<string>>;
  refetch: () => void;
  isLoading: boolean;
}

// 2️⃣ Create Context with proper type
export const MembershipContext = createContext<MembershipContextType>({
  membership: "Loading...",
  clientInfo: null,
  setMembership: () => {},
  refetch: () => {},
  isLoading: true,
});

// 3️⃣ Define props type for provider
interface MembershipProviderProps {
  children: ReactNode;
}

// 4️⃣ Provider Component
export const MembershipProvider = ({ children }: MembershipProviderProps) => {
  const currentUser = useSelector((state: RootState) => state.auth);
  const profileInfoNeeded = [
    "companyLogoUrl",
    "companyName",
    "companyEmail",
    "companyForeignName",
    "membershipType",
  ];

  const {
    data: clientInfo,
    refetch,
    isLoading,
  } = useQuery({
    queryKey: ["clientInfo", currentUser],
    queryFn: () =>
      _clientProfileService.getMainProfileDyanamically(profileInfoNeeded),
    enabled: !!currentUser,
    refetchOnWindowFocus: false,
  });

  const [membership, setMembership] = useState("Loading...");

  useEffect(() => {
    if (isLoading) {
      setMembership("Loading...");
      return;
    }

    if (clientInfo?.membershipType) {
      setMembership(clientInfo.membershipType);
    } else {
      setMembership("No Membership");
    }
  }, [clientInfo, isLoading]);

  return (
    <MembershipContext.Provider
      value={{
        membership,
        clientInfo: clientInfo || null,
        setMembership,
        refetch,
        isLoading,
      }}
    >
      {children}
    </MembershipContext.Provider>
  );
};
