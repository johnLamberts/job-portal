import { CardDescription } from "@/components/ui/card";
import { Check } from "lucide-react";

type Props = {
  description: string;
};

const Features = ({ description }: Props) => {
  return (
    <div className="flex items-center gap-x-2">
      <Check className="text-green-700 font-semibold shrink-0 w-6 h-6" />{" "}
      <CardDescription className="text-sm font-medium text-wrap">
        {description}
      </CardDescription>
    </div>
  );
};

export default Features;
