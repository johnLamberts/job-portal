import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { emailVerification } from "@/services/client/clientRegistration";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import "react-toastify/dist/ReactToastify.css";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { PocketIcon } from "lucide-react";
import { TextField } from "@mui/material";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const CreateAccountEmailVerification: React.FC<Props> = ({
  isOpen,
  onOpenChange,
}) => {
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: async ({
      email,
      companyType,
    }: {
      email: string;
      companyType: string;
    }) => {
      await emailVerification(email, companyType);
    },
    onSuccess: () => {
      toast.success(
        "A verification email has been sent. Please check your inbox to verify your email address.",
        {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        }
      );
      navigate("/client/email-verification");
    },
    onError: (error: any) => {
      toast.error(
        `Verification failed: ${
          error.response?.data?.message || "Unknown error"
        }`,
        {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        }
      );
    },
  });

  const handleEmailVerification = () => {
    const emailInput = document.getElementById(
      "companyEmail"
    ) as HTMLInputElement;
    const companyTypeInput = localStorage.getItem("companyType");

    if (
      emailInput &&
      emailInput.value.trim() &&
      companyTypeInput &&
      companyTypeInput
    ) {
      mutation.mutate({
        email: emailInput.value.trim(),
        companyType: companyTypeInput,
      });
    } else {
      toast.error("Please enter a valid email address and company type.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(val) => onOpenChange(val)}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-3">
            <PocketIcon />
            Billingual Jobs{" "}
          </DialogTitle>
        </DialogHeader>
        <div className="mt-3 pr-6">
          <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold"></DialogTitle>
        </div>
        <div className="w-full items-center justify-center">
          <div className="w-full">
            <div className="grid gap-2 text-center">
              <h1 className="text-3xl font-bold">Create Account</h1>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="companyEmail">
                Company Email{" "}
                <span className="text-red-600 font-semibold">*</span>{" "}
              </Label>
              <TextField
                margin="normal"
                required
                fullWidth
                id="companyEmail"
                name="companyEmail"
                autoFocus
                autoComplete="off"
              />
            </div>
            <div className="mt-4">
              <Button className="w-full" onClick={handleEmailVerification}>
                Verify my email address
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAccountEmailVerification;
