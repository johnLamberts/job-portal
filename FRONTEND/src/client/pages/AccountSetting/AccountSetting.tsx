
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Edit } from "lucide-react";
import { useState } from "react";
import ChangePasswordDialog from "./component/ChangePasswordDialog";
type Props = {};
const AccountSetting = (props: Props) => {
  const [isChangePasswordDialogOpen, setIsChangePasswordDialogOpen] =
    useState(false);
  return (
    <ScrollArea
      className="h-[calc(100vh-129px)] bg-background border-l border-border mt-1 px-4 shadow-sm "
      viewportRef={null}
    >
      <section className="px-5 flex justify-between items-start mb-4">
        <div className="w-3/5">
          <h3 className="text-xl font-semibold">Account Settings</h3>
          <p className="my-1 text-muted-foreground">
            Manage your account preferences
          </p>
        </div>
      </section>

      <Separator className="my-4" />

      {/* <Separator className="my-4" /> */}

      <section className="px-5 flex justify-between items-start mb-4 ">
        <div className="w-full">
          <div className="flex justify-between items-center ">
            <div>
              <p className="text-lg font-semibold">Change Password</p>
              <p className="my-1 text-base text-muted-foreground">
                Set your strong password
              </p>
            </div>

            <Button
              onClick={() => setIsChangePasswordDialogOpen(true)}
              variant={"ghost"}
              className="scale-150 text-green-800 hover:text-green-800"
            >
              <Edit />
            </Button>
          </div>
        </div>

        <ChangePasswordDialog
          isOpen={isChangePasswordDialogOpen}
          onOpenChange={setIsChangePasswordDialogOpen}
        />
      </section>
    </ScrollArea>
  );
};

export default AccountSetting;
