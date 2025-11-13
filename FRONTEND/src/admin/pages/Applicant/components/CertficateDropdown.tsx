"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { memo, useState, useMemo, useRef, useCallback } from "react";

type Category = {
  id: number;
  name: string;
  mainCategoryId?: number;
};

type Props = {
  selectedCertificate: string;
  certificateMainCategories: Category[];
  certificateSubCategories: Category[];
  handleFilterChange: (type: string, value: string) => void;
};

type SubCategoryMenuProps = {
  main: Category;
  children: Category[];
  handleFilterChange: (type: string, value: string) => void;
  clearSearch: () => void;
};

const SubCategoryMenu = memo(
  ({
    main,
    children,
    handleFilterChange,
    clearSearch,
  }: SubCategoryMenuProps) => {
    return (
      <DropdownMenuSub key={main.id}>
        <DropdownMenuSubTrigger>{main.name}</DropdownMenuSubTrigger>
        <DropdownMenuPortal>
          <DropdownMenuSubContent>
            {children.map((sub) => (
              <DropdownMenuItem
                key={sub.id}
                onClick={() => {
                  handleFilterChange("Certificate", sub.name);
                  clearSearch();
                }}
              >
                {sub.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuPortal>
      </DropdownMenuSub>
    );
  },
  (prev, next) =>
    prev.main.id === next.main.id &&
    prev.main.name === next.main.name &&
    prev.children.length === next.children.length &&
    prev.children.every(
      (c, i) => c.id === next.children[i].id && c.name === next.children[i].name
    )
);
SubCategoryMenu.displayName = "SubCategoryMenu";

export const CertificateDropdown = ({
  selectedCertificate,
  certificateMainCategories,
  certificateSubCategories,
  handleFilterChange,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputTrigger, setInputTrigger] = useState(0);

  const handleInputChange = useCallback(() => {
    setInputTrigger((prev) => prev + 1);
  }, []);

  const clearSearch = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.value = "";
      handleInputChange();
    }
  }, [handleInputChange]);

  // Group subcategories by main category ID
  const subCategoriesByMainId = useMemo(() => {
    const map = new Map<number, Category[]>();
    for (const sub of certificateSubCategories) {
      if (sub.mainCategoryId == null) continue;
      if (!map.has(sub.mainCategoryId)) {
        map.set(sub.mainCategoryId, []);
      }
      map.get(sub.mainCategoryId)!.push(sub);
    }
    return map;
  }, [certificateSubCategories]);

  // Filter main categories based on search
  const filteredMainCategories = useMemo(() => {
    const search = inputRef.current?.value?.toLowerCase() || "";
    return certificateMainCategories.filter((main) => {
      const matchMain = main.name.toLowerCase().includes(search);
      const matchSub = (subCategoriesByMainId.get(main.id) || []).some((sub) =>
        sub.name.toLowerCase().includes(search)
      );
      return matchMain || matchSub;
    });
  }, [inputTrigger, certificateMainCategories, subCategoriesByMainId]);

  const renderedDropdownItems = useMemo(() => {
    return filteredMainCategories.map((main) => {
      const subCategories = subCategoriesByMainId.get(main.id) || [];

      const handleClick = () => {
        handleFilterChange("Certificate", main.name);
        clearSearch();
      };

      return subCategories.length > 0 ? (
        <SubCategoryMenu
          key={main.id}
          main={main}
          children={subCategories}
          handleFilterChange={handleFilterChange}
          clearSearch={clearSearch}
        />
      ) : (
        <DropdownMenuItem key={main.id} onClick={handleClick}>
          {main.name}
        </DropdownMenuItem>
      );
    });
  }, [
    filteredMainCategories,
    subCategoriesByMainId,
    handleFilterChange,
    clearSearch,
  ]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-[200px] justify-between",
            selectedCertificate && "text-primary"
          )}
        >
          {selectedCertificate || "Certificate"}
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[200px] max-h-[300px] overflow-y-auto">
        <div className="px-2 py-1">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search certificate"
            onChange={handleInputChange}
            className="w-full rounded-md border px-2 py-1 text-sm"
          />
        </div>
        {renderedDropdownItems}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
