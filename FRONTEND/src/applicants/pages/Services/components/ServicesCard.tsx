import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

type Props = {
  imageLink?: string;
  Logo?: LucideIcon;
  heading: string;
  description: string;
};

const ServicesCard = ({ imageLink, Logo, heading, description }: Props) => {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center justify-center gap-y-5">
          {imageLink != undefined && (
            <img src={imageLink} alt="service-image" className="w-[140px]" />
          )}

          {Logo != undefined && <Logo className="w-10 h-10 text-primary" />}

          <div className="flex flex-col items-center gap-y-1 ">
            <h3 className="text-lg font-semibold">{heading}</h3>
            <p className="text-muted-foreground text-center">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ServicesCard;
