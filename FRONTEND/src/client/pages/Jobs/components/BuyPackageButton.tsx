import { Button } from "@/components/ui/button";
import { FC } from "react";
import { useNavigate } from "react-router-dom";

interface BuyPackageButtonProps {
  className?: string;
  variant?: "default" | "outline" | "ghost" | "link";
}

const BuyPackageButton: FC<BuyPackageButtonProps> = ({
  className,
  variant,
}) => {
  const navigate = useNavigate();
  return (
    <Button
      variant={variant}
      className={className}
      onClick={() => navigate("/client/buy-credits")}
    >
      Buy Credits
    </Button>
  );
};
export default BuyPackageButton;
