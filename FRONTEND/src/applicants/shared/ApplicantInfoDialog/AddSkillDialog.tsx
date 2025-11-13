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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const AddSkillDialog = ({ isOpen, onOpenChange }: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Skills</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 mb-3 mt-4">
          <div className="flex flex-col gap-2">
            <Label>Skill Name</Label>
            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Select skill name" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Skills</SelectLabel>
                  <SelectItem value="japanese">Japanese</SelectItem>
                  <SelectItem value="123">50k - 75k</SelectItem>
                  <SelectItem value="34">80k - 100k</SelectItem>
                  <SelectItem value="34">120k+</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <RadioGroup defaultValue="comfortable" className="flex ">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="default" id="r1" />
                <Label htmlFor="r1">Beginner</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="comfortable" id="r2" />
                <Label htmlFor="r2">Intermediate</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="compact" id="r3" />
                <Label htmlFor="r3">Expert</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="flex flex-col gap-2">
            <Label>How many year/s of experience?</Label>
            <Input type="number" />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Add Skill</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddSkillDialog;
