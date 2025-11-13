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
import { Edit, PlusCircle } from "lucide-react";
import { useState } from "react";
import AddSkillDialog from "./AddSkillDialog";

type Props = {
  onNextPage: () => void;
};

const FormPageSix = ({ onNextPage }: Props) => {
  const [isAddSkillDialogOpen, setIsAddSkillDialogOpen] = useState(false);
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Skills
        </DialogTitle>
      </div>
      <ScrollArea className="h-[calc(100vh-350px)] mt-2 pr-6 pb-6 relative">
        <form>
          <Card className="hover:shadow-md  mb-4">
            <CardTitle>
              <CardContent className="px-4 py-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="">React TypeScript</CardTitle>
                  <Button size="icon" variant="ghost">
                    <Edit />
                  </Button>
                </div>

                <CardDescription className="font-semibold">
                  Intermediate
                </CardDescription>
                <CardDescription className="text-muted-foreground">
                  2 years of experience
                </CardDescription>
              </CardContent>
            </CardTitle>
          </Card>

          <div className="flex justify-end">
            <Button
              variant="secondary"
              onClick={(e) => {
                e.preventDefault();
                setIsAddSkillDialogOpen(true);
              }}
            >
              <PlusCircle className="mr-2" /> Add Skill
            </Button>
          </div>
          <div className="w-full flex justify-end items-center mt-8 absolute bottom-0 pr-6">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div>
        </form>
      </ScrollArea>
      <AddSkillDialog
        isOpen={isAddSkillDialogOpen}
        onOpenChange={setIsAddSkillDialogOpen}
      />
    </>
  );
};

export default FormPageSix;
