/*******************************************************************************
     Copyright (c) JK All rights reserved.

     FILE NAME: BannerManagement.tsx
     MODULE NAME:  Client Banner
     CREATED BY: OFFSHORE-ARMAND
     DATE CREATED: 2024.12.10
     REVISION HISTORY :

     VERSION     ROUND    DATE           PIC          DESCRIPTION
     100-00-01   1     2024.04.23     OFFSHORE-ARMAND       Initial Draft
*******************************************************************************/
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

import { deleteBanner } from "@/services/client/Banner/ServicesBanner";
import { toast } from "react-toastify";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (data: int) => void;
  getBannerID: int;
};

const DeleteBannerAlertDialog = ({ isOpen, onOpenChange, onRemove,getBannerID }: Props) => {
  // useEffect(() => {
  //   console.log(getBannerID,213213)
  // }, [getBannerID]);
  //#region 
  const saveRemove = () => {
    deleteBanner(getBannerID).then(function(e){
      onOpenChange(false);
      onRemove(getBannerID);
      toast.success("Banner was successfully removed!", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    })
    .catch(function(e){
      
    });
  }
  //#endregion
  
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm Banner Deletion</AlertDialogTitle>
          <AlertDialogDescription>
            Deleting this banner cannot be undone. Your advertisement and
            reservation schedule will be permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={() => {
              saveRemove()
            }}
          >
            Remove
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteBannerAlertDialog;
