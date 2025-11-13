import { cn } from "@/lib/utils";
import { ComponentProps, FC } from "react";

export const ResponsiveParagraph: FC<
  ComponentProps<"p"> & { type: "Header" | "Content" }
> = ({ children, className, type, ...rest }) => {
  return (
    <p
      className={cn(
        type === "Content"
          ? "text-xs sm:text-sm md:text-md"
          : "text-lg sm:text-xl md:text-2xl",
        className,
      )}
      {...rest}
    >
      {children}
    </p>
  );
};
