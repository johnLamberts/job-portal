import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { User, Flag, Globe, ShieldCheck, ShieldX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UserInfo, UserMaster } from "@/models/adminModels/usermaster";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getUserInfo } from "@/services/admin/usermaster/usermaster";
import { useState } from "react";

interface AccountDetailsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  appUserId: string | null;
}

const AccountDetailsDialog = ({
  isOpen,
  onOpenChange,
  appUserId,
}: AccountDetailsDialogProps) => {
  const [shouldFetch, setShouldFetch] = useState(false);
  const {data: viewedAccount, isLoading, isError, error} = useQuery({
    queryKey:[null],
    queryFn: () => getUserInfo(appUserId),
    enabled: !!isOpen && !!appUserId,
    refetchOnWindowFocus: false,
  });
  if (!isOpen) return null;
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {viewedAccount && (
        <DialogContent className="sm:max-w-lg p-6 space-y-4 rounded">
          {/* Dialog Title */}
          <DialogTitle className="text-xl font-semibold text-accent-foreground">
            Account Details
          </DialogTitle>
          {/* Applicant's General Information */}
          <section className="space-y-2">
            <div className="flex items-center space-x-2">
              <User className="w-5 h-5 text-accent-foreground" />
              <h3 className="text-lg font-medium">User Information</h3>
            </div>
            <div className="flex flex-col gap-3">
              <div className="pl-6">
                <DialogDescription className="text-base">
                  <strong>First Name:</strong>{" "}
                  {viewedAccount.firstName}
                </DialogDescription>
              </div>
              <div className="pl-6">
                <DialogDescription className="text-base">
                  <strong>Last Name:</strong>{" "}
                  {viewedAccount.lastName}
                </DialogDescription>
              </div>

              <div className="pl-6">
                <DialogDescription className="text-base">
                  <strong>Username:</strong>{" "}
                  {viewedAccount.username}
                </DialogDescription>
              </div>
              <div className="pl-6">
                <DialogDescription className="text-base">
                  <strong>Email:</strong> {viewedAccount.email}
                </DialogDescription>
              </div>

              <div className="pl-6">
                <DialogDescription className="text-base">
                  <strong>Position:</strong> {viewedAccount.position}
                </DialogDescription>
              </div>

              <div className="pl-6">
                <DialogDescription className="text-base">
                  <strong>Gender:</strong> {viewedAccount.gender == true ? "Male" : "Female"}
                </DialogDescription>
              </div>
              <div className="pl-6 flex items-center space-x-2">
                <DialogDescription className="text-base">
                  <strong>Gender:</strong> {viewedAccount.roleId} {/* Display the gender label if needed */}
                </DialogDescription>
                {viewedAccount.status === true ? (
                  <ShieldCheck className="w-5 h-5 text-green-500" /> // Icon for true status
                ) : (
                  <ShieldX className="w-5 h-5 text-red-500" /> // Icon for false status
                )}
              </div>
            </div>
          </section>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </DialogFooter>
          {/* Nationality and Country Section */}
          {/* <section className="space-y-2">
            <div className="flex items-center space-x-2">
              <Flag className="w-5 h-5 text-gray-500" />
              <h3 className="text-md font-medium">Location Details</h3>
            </div>
            <div className="grid grid-cols-2 pl-6">
              <DialogDescription className="text-sm">
                <strong>Nationality:</strong> {viewedAccount.nationality}
              </DialogDescription>
              <DialogDescription className="text-sm">
                <strong>Country:</strong> {viewedAccount.country}
              </DialogDescription>
            </div>
          </section> */}
        </DialogContent>
      )}
    </Dialog>
  );
};

export default AccountDetailsDialog;
