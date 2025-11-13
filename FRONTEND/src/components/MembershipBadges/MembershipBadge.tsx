import { ComponentProps, FC } from "react";
import BronzeBadgeImg from "@/assets/BRONZE BADGE.png";
import SilverBadgeImg from "@/assets/SILVER BADGE.png";
import GoldBadgeImg from "@/assets/GOLD BADGE.png";
import { cn } from "@/lib/utils";

const MembershipBadge: FC<
  ComponentProps<"div"> & { membershipType?: string }
> = ({ className, membershipType, ...rest }) => {
  if (!membershipType) return <></>;
  switch (membershipType) {
    case "Gold":
      return (
        <div className={cn("w-14", className)} {...rest}>
          <img src={GoldBadgeImg} />
        </div>
      );
    case "Silver":
      return (
        <div className={cn("w-14", className)} {...rest}>
          <img src={SilverBadgeImg} />
        </div>
      );
    case "Bronze":
      return (
        <div className={cn("w-14", className)} {...rest}>
          <img src={BronzeBadgeImg} />
        </div>
      );
  }
};

export default MembershipBadge;
