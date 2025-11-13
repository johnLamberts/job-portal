import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { BookOpen } from "lucide-react";
import { Email } from "@mui/icons-material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getClientDetailsById } from "@/services/admin/AccountVerification/AccountVerification-service";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  targetUser: string;
};

const ViewUploadDocu = ({ isOpen, onOpenChange, targetUser }: Props) => {
  const queryClient = useQueryClient();
  const { data: clientinfo, isLoading } = useQuery({
    queryKey: ["ClientInfo"],
    queryFn: () => getClientDetailsById(targetUser),
    staleTime: 5000,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-md rounded bg-background shadow-sm border">
        {/* <DialogHeader>
          <DialogTitle>View Uploaded Documents</DialogTitle>
        </DialogHeader> */}
        <Tabs defaultValue="for-clientinfo" className="w-[400px]">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="for-clientinfo">Client Information</TabsTrigger>
            <TabsTrigger value="for-submitteddocu">
              Submitted Documents
            </TabsTrigger>
          </TabsList>

          <TabsContent value="for-clientinfo">
            {isLoading ? (
              "Loading.."
            ) : clientinfo ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <span className="p-1 ">Company Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="space-y-1">
                    <Label htmlFor="companyName">
                      Company Name : {clientinfo.companyName}
                    </Label>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="industry">
                      Industry : {clientinfo.industry}
                    </Label>
                  </div>
                  <div>
                    <Label htmlFor="country">
                      Country : {clientinfo.country}
                    </Label>
                  </div>
                  <div>
                    <Label htmlFor="verifiedStatus">
                      Account Status : {clientinfo.verifiedStatus}
                    </Label>
                  </div>
                </CardContent>

                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Email className="h-5 w-5 text-primary" />
                    <span className="p-1 ">Contact Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="space-y-1">
                    <Label htmlFor="personInCharge">
                      Representative : {clientinfo.personInCharge}
                    </Label>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="companyEmail">
                      Email : {clientinfo.companyEmail}
                    </Label>
                  </div>
                  <div>
                    <Label htmlFor="phoneNumber">
                      Phone Number : {clientinfo.phoneNumber}
                    </Label>
                  </div>
                </CardContent>
              </Card>
            ) : (
              "No client information available."
            )}
          </TabsContent>

          <TabsContent value="for-submitteddocu">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>Submitted Documents</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="space-y-1">
                  <Label htmlFor="pending">Pending Images</Label>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="Pedingdocuments">Pending Documents</Label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default ViewUploadDocu;
