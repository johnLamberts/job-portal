import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "@/components/ui/select";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Edit, PlusCircle, Trash } from "lucide-react";
import { useState } from "react";
import AddRoleDialog from "./AddRoleDialog";

type Props = {
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile

  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const WorkExpFormDialog = ({
  onNextPage,
  onPrevPage,
  actionType,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  const [isAddRoleDialogOpen, setIsAddRoleDialogOpen] = useState(false);
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Work Experiences
        </DialogTitle>
        <div className="w-[80%] mx-auto">
          <DialogDescription className="text-center text-muted-foreground text-sm">
            (Start with most recent)
          </DialogDescription>
        </div>
      </div>
      <ScrollArea className="h-[calc(100vh-350px)] mt-2 pr-6 pb-6 relative">
        <form>
          <Card className="hover:shadow-md  mb-4">
            <CardTitle>
              <CardContent className="px-4 py-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="">Junior Software Engineer</CardTitle>
                  <div className="flex gap-2 items-center">
                    <Button size="icon" variant="outline">
                      <Edit />
                    </Button>

                    <Button size="icon" variant="destructive">
                      <Trash />
                    </Button>
                  </div>
                </div>

                <CardDescription className="font-semibold">
                  Seiko-IT Solution Philippines Inc
                </CardDescription>
                <CardDescription className="text-muted-foreground">
                  Sept. 2024 - Present (1 month)
                </CardDescription>
              </CardContent>
            </CardTitle>
          </Card>

          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                setIsAddRoleDialogOpen(true);
              }}
            >
              <PlusCircle className="mr-2" /> Add Role
            </Button>
          </div>
          {/* <div className="w-full flex justify-end items-center mt-8 absolute bottom-0 pr-6">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}

          {/* <div className="flex justify-between items-center gap-2 mt-8">
            <Button variant="outline" onClick={() => onPrevPage()}>
              Previous
            </Button>
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}
          {actionType === "afterRegistration" ? (
            <div className="flex justify-between items-center gap-2 mt-8">
              <Button variant="outline" onClick={() => onPrevPage()}>
                Previous
              </Button>
              <Button onClick={() => onNextPage()}>Next</Button>
            </div>
          ) : (
            <div className="flex justify-end items-center gap-2 mt-8">
              {/* This will be changed in to cancel */}
              <Button variant="outline" onClick={() => onCancelProfileUpdate()}>
                Cancel
              </Button>
              <Button onClick={() => onSaveProfile()}>Save</Button>
            </div>
          )}
        </form>
      </ScrollArea>
      <AddRoleDialog
        isOpen={isAddRoleDialogOpen}
        onOpenChange={setIsAddRoleDialogOpen}
      />
    </>
  );
};

export default WorkExpFormDialog;
