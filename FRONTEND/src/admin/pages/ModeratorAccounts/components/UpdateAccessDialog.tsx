import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import AlertConfirmationDialog from "./AlertConfirmationDialog";
import { Client } from "@/models/ClientModel";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { FormControl, FormItem, FormLabel } from "@/components/ui/form";

import { DialogDescription } from "@radix-ui/react-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserInfo } from "@/models/adminModels/usermaster";

interface UpdateAccessDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  accountToUpdate: UserInfo | null;
}

const UpdateAccessDialog = ({
  isOpen,
  onOpenChange,
  accountToUpdate,
}: UpdateAccessDialogProps) => {
  const [accountAccess, setAccountAccess] = useState<string | undefined>(
    //accountToUpdate?.appUserInfo?.roleName
  );

  const [isAlertConfirmationOpen, setIsAlertConfirmationOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="h-[calc(100vh-20px)] p-6 max-w-2xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Update Module Access</DialogTitle>
        <div className="grid grid-cols-2">
          <section>
            {/* <div className="grid grid-cols-2">
              <DialogDescription className="font-semibold">
                Employee ID:
              </DialogDescription>

              <DialogDescription>Emp-00{accountToUpdate?.id}</DialogDescription>
            </div>
            <div className="grid grid-cols-2">
              <DialogDescription className="font-semibold">
                Username:
              </DialogDescription>

              <DialogDescription>
                {accountToUpdate?.appUserInfo.username}
              </DialogDescription>
            </div>

            <div className="flex items-center gap-2">
              <DialogDescription className="font-semibold">
                Email:
              </DialogDescription>

              <DialogDescription>
                {accountToUpdate?.appUserInfo.email}
              </DialogDescription>
            </div> */}
          </section>
{/* 
          <section>
            <div className="grid grid-cols-2">
              <DialogDescription className=" font-semibold">
                Full Name:
              </DialogDescription>

              <DialogDescription>
                {accountToUpdate?.appUserInfo.firstName}{" "}
                {accountToUpdate?.appUserInfo.lastName}
              </DialogDescription>
            </div>

            <div className="grid grid-cols-2">
              <DialogDescription className=" font-semibold">
                Position:
              </DialogDescription>

              <DialogDescription>{accountToUpdate?.position}</DialogDescription>
            </div>
          </section> */}
        </div>

        {/* Upload Document Form */}
        <form className=" mt-4 text-foreground">
          <div className="grid grid-cols-3 mb-5 text-primary-foreground bg-primary py-1 rounded-lg font-semibold">
            <div className="flex justify-center">
              <DialogHeader>Modules</DialogHeader>
            </div>

            <div className="flex justify-center">
              <DialogHeader>No Access</DialogHeader>
            </div>

            <div className="flex justify-center">
              <DialogHeader>Read & Write Access</DialogHeader>
            </div>
          </div>

          <ScrollArea className="h-[calc(100vh-380px)]">
            <div className="flex flex-col gap-y-7">
              <RadioGroup
                defaultValue="no-access"
                className="grid grid-cols-3 justify-center items-center hover:bg-secondary"
              >
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Client Accounts
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup
                defaultValue="no-access"
                className="grid grid-cols-3 justify-center items-center"
              >
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground "
                  >
                    Client Account Verification
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup defaultValue="no-access" className="grid grid-cols-3">
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Applicant Accounts
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup defaultValue="no-access" className="grid grid-cols-3">
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Credit Authorization
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup defaultValue="no-access" className="grid grid-cols-3">
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Package Price Master
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup defaultValue="no-access" className="grid grid-cols-3">
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Subscription Price Master
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup defaultValue="no-access" className="grid grid-cols-3">
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Single Purchase Price Master
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup defaultValue="no-access" className="grid grid-cols-3">
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    User Accounts
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup defaultValue="no-access" className="grid grid-cols-3">
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Reported Reviews Module
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup defaultValue="no-access" className="grid grid-cols-3">
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    Announcement Module
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              <RadioGroup defaultValue="no-access" className="grid grid-cols-3">
                <div className="flex justify-center">
                  <Label
                    htmlFor="ScoutEmailAccess"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    FAQ Module
                  </Label>
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="no-access"
                    id="r1"
                    className="text-foreground border-black"
                  />
                </div>

                <div className="flex justify-center">
                  <RadioGroupItem
                    value="read-write-access"
                    id="r2"
                    className="text-foreground border-black"
                  />
                </div>
              </RadioGroup>

              {/* <RadioGroup                  
                        defaultValue="no-access"                  
                        className='grid grid-cols-3'
                    >
                        <Label htmlFor="ScoutEmailAccess" className="text-sm font-medium text-muted-foreground">
                            Scout Email
                        </Label>
        
                        <RadioGroupItem value="no-access" id="r1" className='text-foreground border-border'/>
        
                        <RadioGroupItem value="read-write-access" id="r2" className='text-foreground border-border'/>                
                </RadioGroup> */}
            </div>
          </ScrollArea>

          <DialogFooter className="flex justify-end space-x-2 mt-10">
            <Button
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={(e) => {
                e.preventDefault();
                setIsAlertConfirmationOpen(true);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </form>
        <AlertConfirmationDialog
          isOpen={isAlertConfirmationOpen}
          onOpenChange={setIsAlertConfirmationOpen}
        />
      </DialogContent>
    </Dialog>
    // <Dialog open={isOpen} onOpenChange={onOpenChange}>
    //   {accountToUpdate && (
    //     <DialogContent className="min-w-32 max-w-3xl p-6 space-y-4 rounded">
    //       {/* Dialog Title */}
    //       <DialogTitle className="text-xl font-semibold text-accent-foreground">
    //         Update User Access Rights
    //       </DialogTitle>

    //       <section className="flex flex-col space-y-3">
    //         <h3 className="text-md font-medium">User Access Guidelines</h3>
    //         <div className="grid grid-cols-2">
    //           <DialogDescription className="text-sm">
    //             Super Admin
    //           </DialogDescription>
    //           <DialogDescription className="text-sm text-muted-foreground italic">
    //             - has full access to all modules
    //           </DialogDescription>
    //         </div>

    //         <Separator />

    //         <div className="grid grid-cols-2">
    //           <DialogDescription className="text-sm">Admin</DialogDescription>
    //           <DialogDescription className="text-sm text-muted-foreground italic">
    //             - has moderate access;{" "}
    //             <span className="font-semibold">does not have access </span>
    //             to{" "}
    //             <span className="font-semibold">
    //               Updating User Access Rights{" "}
    //             </span>{" "}
    //             and <span className="font-semibold">Package Module</span>
    //           </DialogDescription>
    //         </div>

    //         <Separator />

    //         <div className="grid grid-cols-2">
    //           <DialogDescription className="text-sm">
    //             Moderator
    //           </DialogDescription>
    //           <DialogDescription className="text-sm text-muted-foreground italic">
    //             - has limited access; can only access
    //             <span className="font-semibold">
    //               {" "}
    //               Post Review Management
    //             </span>{" "}
    //             and <span className="font-semibold">
    //               Client Verification
    //             </span>{" "}
    //             modules
    //           </DialogDescription>
    //         </div>

    //         <Separator />
    //       </section>

    //       <div className="flex justify-around items-start">
    //         {/* Applicant's General Information */}
    //         <section className="space-y-2">
    //           <div className="flex items-center space-x-2">
    //             <User className="w-5 h-5 text-accent-foreground" />
    //             <h3 className="text-md font-medium">User Information</h3>
    //           </div>
    //           <div className="grid grid-cols-2 pl-6">
    //             <DialogDescription className="text-sm">
    //               <strong>Full Name:</strong>{" "}
    //               {accountToUpdate.appUserInfo.firstName}{" "}
    //               {accountToUpdate.appUserInfo.lastName}
    //             </DialogDescription>
    //             {/* <DialogDescription className="text-sm"><strong></strong> {accountToUpdate.appUserInfo.lastName}</DialogDescription>               */}
    //           </div>
    //           <div className="pl-6">
    //             <DialogDescription className="text-sm">
    //               <strong>Email:</strong> {accountToUpdate.appUserInfo.email}
    //             </DialogDescription>
    //           </div>

    //           <div className="pl-6">
    //             <DialogDescription className="text-sm">
    //               <strong>Current Role:</strong>{" "}
    //               {accountToUpdate.appUserInfo.roleName}
    //             </DialogDescription>
    //           </div>

    //           <div className="pl-6">
    //             <DialogDescription className="text-sm">
    //               <strong>Gender:</strong> {accountToUpdate.gender}
    //             </DialogDescription>
    //           </div>

    //           <div className="pl-6">
    //             <DialogDescription className="text-sm">
    //               <strong>Nationality:</strong> {accountToUpdate.nationality}
    //             </DialogDescription>
    //           </div>
    //           <div className="pl-6">
    //             <DialogDescription className="text-sm">
    //               <strong>Country:</strong> {accountToUpdate.country}
    //             </DialogDescription>
    //           </div>
    //         </section>

    //         <div className="flex flex-col gap-y-2">
    //           <Label
    //             htmlFor="accessRights"
    //             className="text-sm font-semibold text-muted-foreground"
    //           >
    //             Role:{" "}
    //           </Label>
    //           <Select
    //             name="accessRights"
    //             defaultValue={accountToUpdate.appUserInfo.roleName}
    //             onValueChange={(value) => {
    //               setAccountAccess(value);
    //             }}
    //           >
    //             <SelectTrigger className="w-[175px] text-accent-foreground border-neutral-500 rounded">
    //               <SelectValue placeholder="Set Access Rights" />
    //             </SelectTrigger>
    //             <SelectContent>
    //               <SelectItem value="Moderator">Moderator</SelectItem>
    //               <SelectItem value="Admin">Admin</SelectItem>
    //               <SelectItem value="Super Admin">Super Admin</SelectItem>
    //             </SelectContent>
    //           </Select>
    //         </div>
    //       </div>

    //       <DialogFooter>
    //         <div className="flex justify-end space-x-3 mt-6">
    //           <Button
    //             variant="ghost"
    //             onClick={(e) => {
    //               e.preventDefault();
    //               onOpenChange(false);
    //             }}
    //           >
    //             Cancel
    //           </Button>
    //           {/* Alert Dialog Confirmation */}
    //           <Button
    //             variant="default"
    //             onClick={(e) => {
    //               e.preventDefault();
    //               /* Logic to send email */
    //               onOpenChange(false);
    //             }}
    //           >
    //             Update
    //           </Button>
    //         </div>
    //       </DialogFooter>
    //     </DialogContent>
    //   )}
    // </Dialog>
  );
};

export default UpdateAccessDialog;
