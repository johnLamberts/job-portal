import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

type Props = {
  onUpdateFile: () => void;
  onDeleteFile: () => void;
  onDownloadFile: () => void;
};

const ActionButtons = ({
  onUpdateFile,
  onDeleteFile,
  onDownloadFile,
}: Props) => {
  const [dropdownIsOpen, setDropdownIsOpen] = useState<boolean>(false);
  return (
    <DropdownMenu open={dropdownIsOpen} onOpenChange={setDropdownIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-fit">
        {/* <DropdownMenuLabel>Appearance</DropdownMenuLabel> */}
        {/* <DropdownMenuSeparator /> */}
        <DropdownMenuCheckboxItem
          onClick={() => {
            setDropdownIsOpen(false);
            onUpdateFile();
          }}
        >
          Update
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          onClick={() => {
            setDropdownIsOpen(false);
            onDownloadFile();
          }}
        >
          Download
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          onClick={() => {
            setDropdownIsOpen(false);
            onDeleteFile();
          }}
        >
          Delete
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ActionButtons;
