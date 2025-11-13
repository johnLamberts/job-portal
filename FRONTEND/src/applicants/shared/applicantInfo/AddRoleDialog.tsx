import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const AddRoleDialog = ({ isOpen, onOpenChange }: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Work Experience</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-2">
            <Label>Position</Label>
            <Input type="text" />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Company Name</Label>
            <Input type="text" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-2">
            <Label>Industry</Label>
            <Input type="text" />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Location</Label>
            <Input type="text" />
          </div>
        </div>

        <div>
          <DialogDescription className="font-medium ">
            Year of Employment
          </DialogDescription>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Started</Label>
              <Input type="date" />
            </div>

            <div>
              <Label>Ended</Label>
              <Input type="date" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div>
            <Label>Description (recommended)</Label>
            <DialogDescription>
              Summarize your responsibilities, skills, and achievements
            </DialogDescription>
          </div>

          <Textarea rows={10}></Textarea>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Add</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddRoleDialog;
