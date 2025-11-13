import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import ChangePasswordDialog from "./components/ChangePasswordDialog";
import { useMutation } from "@tanstack/react-query";
import { deleteAccount } from "@/services/applicant/applicantProfileService";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { logout } from "@/redux/slices/authSlice";
import { useDispatch } from "react-redux";
import DeleteConfirmationModal from "../Profile/components/DeleteConfirmationModal";
import { Spinner } from "@/components/ui/spinner";
import { Edit, Edit2, Trash } from "lucide-react";

type Props = {};

const Settings = (props: Props) => {
  const [isEnable, setIsEnable] = useState(true);
  const [isChangePasswordDialogOpen, setIsChangePasswordDialogOpen] =
    useState(false);

  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const dispatch = useDispatch();

  const mutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: (data) => {
      toast.success(data.message);
      dispatch(logout());
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleDeleteButtonClick = async () => {
    mutation.mutate();
  };

  const handleOpenConfirmationModal = () => {
    setIsConfirmationModalOpen(true);
  };

  return (
    <>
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

        <Separator className="my-4 " />

        <section className="px-5 flex justify-between items-start mb-4 ">
          <div className="w-full">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-lg font-semibold">Delete My Account</p>
                <p className="my-1 text-base text-muted-foreground">
                  Permanently delete my billingual jobs account
                </p>
              </div>

              <Button
                variant="ghost"
                onClick={handleOpenConfirmationModal}
                disabled={mutation.isPending}
                className="scale-150 text-red-500 hover:text-red-500"
              >
                {mutation.isPending ? (
                  <Spinner className="text-red-500" />
                ) : (
                  <Trash />
                )}
              </Button>
            </div>
          </div>
        </section>
      </ScrollArea>

      <DeleteConfirmationModal
        title={"Confirm Deletion of Account"}
        description="Are you sure you want to delete your account? Your account will be permanently deleted if not logged in within 24 hrs after deletion!"
        isOpen={isConfirmationModalOpen}
        onOpenChange={setIsConfirmationModalOpen}
        onConfirm={handleDeleteButtonClick}
      />
    </>
  );
};

export default Settings;
