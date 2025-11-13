import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { hideCompleteRegistrationModal } from "@/redux/slices/completeRegistrationSlice";
import { CheckCircle } from "lucide-react";

const showConfetti = () => {
  const end = Date.now() + 3 * 1000; // 3 seconds
  const colors = ["#a786ff", "#fd8bbc", "#eca184", "#f8deb1"];

  const frame = () => {
    if (Date.now() > end) return;

    confetti({
      particleCount: 2,
      angle: 60,
      spread: 55,
      startVelocity: 60,
      origin: { x: 0, y: 0.5 },
      colors: colors,
    });
    confetti({
      particleCount: 2,
      angle: 120,
      spread: 55,
      startVelocity: 60,
      origin: { x: 1, y: 0.5 },
      colors: colors,
    });

    requestAnimationFrame(frame);
  };

  frame();
};

function CompleteRegistrationDialog() {
  const openDialog = useSelector(
    (state: RootState) => state.completeRegistrationModal.isDisplayed,
  );
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleCloseDialog = (val: boolean) => {
    if (val == false) {
      dispatch(hideCompleteRegistrationModal());
    }
  };
  const handleSearchJobsClick = () => {
    // showConfetti();
    navigate("/applicant/jobs");
    // setOpenDialog(false);
    dispatch(hideCompleteRegistrationModal());
  };

  const handleViewResumeClick = () => {
    // showConfetti();
    navigate("/applicant/profile");
    // setOpenDialog(false);
    dispatch(hideCompleteRegistrationModal());
  };

  useEffect(() => {
    if (openDialog) {
      showConfetti();
    }
  }, [openDialog]);

  return (
    <Dialog open={openDialog} onOpenChange={(val) => handleCloseDialog(val)}>
      <DialogContent className="rounded-xl">
        <DialogHeader>
          <DialogTitle className="flex justify-center">
            <span className="text-green-600 italic font-bold text-3xl text-center w-3/4 flex flex-col items-center">
              <CheckCircle className=" w-12 h-12 mr-2" />
              Congratulations for creating your resume!
            </span>
          </DialogTitle>
        </DialogHeader>
        <DialogDescription className="text-md flex justify-center">
          <span className="text-center w-3/4">
            You're one step closer to your next bilingual career. Start your
            search today!
          </span>
        </DialogDescription>
        <DialogDescription className="italic flex justify-center text-red-500 text-4xl font-extrabold">
          Happy Job Hunting!
        </DialogDescription>
        <DialogFooter>
          <div className="w-full flex justify-evenly">
            <Button onClick={handleSearchJobsClick} variant={"default"}>
              Search Jobs
            </Button>
            <Button variant={"secondary"} onClick={handleViewResumeClick}>
              View my Resume
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default CompleteRegistrationDialog;
