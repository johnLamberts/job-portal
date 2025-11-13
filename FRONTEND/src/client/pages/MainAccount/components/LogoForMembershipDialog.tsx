import UploadPhotoDialog from "@/components/UploadPhotoDialog/UploadPhotoDialog";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "sonner";

type LogoForMembershipDialogProps = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  currentImgUrl: string | null;
  onSuccessfulUpload: (newLogoUrl: string) => void;
};

const LogoForMembershipDialog = ({
  isOpen,
  onOpenChange,
  currentImgUrl,
  onSuccessfulUpload,
}: LogoForMembershipDialogProps) => {
  const uploadMutation = useMutation({
    mutationFn: _clientProfileService.uploadLogoForMembershipShowcase,
    onSuccess: (data) => {
      toast.success("Logo for membership was uploaded.");
      onSuccessfulUpload(data.logoForMembershipUrl);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const logoFallback =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQMAAADCCAMAAAB6zFdcAAAAOVBMVEXc3t+rrrDm6Ojp6+vBxMWoq63GyMm7vr/h4+PMzs+wsrSsr7Hk5uamqqzS1NXa3N21uLrV19jJy82x7kSdAAADrUlEQVR4nO2cXYNCQBRAcQ2SQv//x662aDBsSq1rznnooW2V0+R+zJggAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQSpE1FEX0SYrrmxTZf5/qJM1HFCkPSRynFvFC0gmqhjQ+BCJRtGUHUh/NldDCLCScw5hTfpYtO5DzafYM1sGkW3ZQzH+Jq0motutADt9xEJrkv091EklxIJX9Of+8vu3TQd59yDydC3OvUYVGgYNj66BuEoX1iRKzfQft1xTIZ5JEiY0WB+mHFERRqcWBuXzMQabGwRkHOFjLwT0UeOxAgkOTXcSXMuodyyMHUle/SWbzkB/sg+lxcHjXgV13NEXi43DeOCjyQZ2R+eegGpVaXYvSEweSjBSYLvH0xEHmKLhN6ZUDxzCwBoInDvKxggavxkHk7EybwCcHgbP/ZmqfHJRuB/dD+uFgYhycfRoH7mmaNjj64cAdF0zhlQNXfhBWXuUH7jyx7v9x7w7a/rlrGOzIgUg06pJZHIcKTFc878WBFPFtIcUU2VBB2b12Jw4k+J02PKXTr8jsJoo5lnvrI0mbCJpqRtTleJuzbh6T3hDZhYPHQJ+TIFEdV3lexedCaV95zoGVApnZeUlxTTAocJD/5aC/UsXES4PoDhwMY/8pWShBvwM5D9OfpVPU6h1IOe4RnZbNSal3MMx9bhLqJRLUO3B3S60s8M54unkvDiYXLw5WL0l0SZNiwoJuB+6+wI3Mfl3dpNImHA2OHTgYhwSL40NCq8q4LxOaHYi7XdySdxK6H8z4MqHdQTbqCQwlXP+lVzA6FzlqduAOCfbPoWyiwbn/XKbSQeh28Mx6dpPGw6UXx7EEtQ7mQoJtYfRMPro9TKuD12/wMflOHIh79uw5CZW+/oHLQfGyAYcEnQ4m1lQ8LaHfa1Lp4O1bnPq9Jo0OngwJsxLsXtP2HURDB7NVwtMSrF6TPgfvhARbwmNc6XNQ/FElPC2ha7ipcyDjRbevSmgraW0OXJPoL0sotazJ6jlY9+bneyWty4HUK9/om+lzsE5IsPitpHU5WCkkWFwraT0OElkvJDy4VtJqHITpmiHBklApclB9aD8Mk+pxsP61oJMQanHwcXCAAxzgQIODL22PtGkH39gtDQc4wIEOB19SsGkH782r7cJBb988Xx1c2D/ReV+ebw6+tZHmlh24l2V75kDKpbspv8Z2HVx3Aa+Xbqv9Euf/PlUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAJfwAswdQEoubC4AAAAAASUVORK5CYII=";

  const handleUploadFile = (file?: File) => {
    const formData: FormData = new FormData();

    if (file) {
      formData.append("PhotoToUpload", file);
      uploadMutation.mutate(formData);
    }
  };

  return (
    <UploadPhotoDialog
      dialogTitle={"Logo for Membership Showcase"}
      isUploading={uploadMutation.isPending}
      isOpen={isOpen}
      currentImgUrl={currentImgUrl}
      imgFallBack={logoFallback}
      onOpenChange={onOpenChange}
      onUpload={handleUploadFile}
      onClear={function (): void {
        throw new Error("Function not implemented.");
      }}
      imgPreviewClassName="h-[5rem] w-auto rounded-md border-none"
    />
  );
};

export default LogoForMembershipDialog;
