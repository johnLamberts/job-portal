import { Button } from "@/components/ui/button";
import { FC } from "react";
import { useNavigate } from "react-router-dom";

interface JobAdvertisementButtonProps {
  className?: string;
  variant?: "default" | "outline" | "ghost" | "link";
}

const JobAdvertisementButton: FC<JobAdvertisementButtonProps> = ({
  className,
  variant,
}) => {
  const navigate = useNavigate();
  return (
    <Button
      variant={variant}
      className={className}
      onClick={() => navigate("/client/create-job-posting")}
    >
      Job Advertisement
    </Button>
  );
};
export default JobAdvertisementButton;
