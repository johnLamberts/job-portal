import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
  } from "@/components/ui/dialog";
  

  import { Label } from "@/components/ui/label";
  import { Input } from "@/components/ui/input";
  import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select";
  import { Button } from "@/components/ui/button";
import ComboBoxLanguage from "@/applicants/shared/ComboBox/ComboBoxLanguage";
  
  type Props = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
  };
  
  const AdvanceSearchDialog = ({ isOpen, onOpenChange }: Props) => {
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[1000px]">
          <DialogHeader>
            <DialogTitle className="text-xl">Advance Search</DialogTitle>
          </DialogHeader>
  
          <div className="grid grid-cols-2 gap-12">
            <div className="flex flex-col gap-3 w-full">
              <h3 className="text-center text-lg font-semibold mb-2">
                Work Preferences
              </h3>
              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Country: </Label>
                <Input type="text" />
              </div>
  
              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Language: </Label>
                <ComboBoxLanguage defaultValue={null} />
              </div>
  
              <div className="grid grid-cols-2 items-center gap-2">
                <Label>Expected Salary (from - to): </Label>
                <Input type="number" placeholder="From" />
                <div></div>
                <Input type="number" placeholder="To" />
              </div>
  
              <div className="grid grid-cols-2 items-center gap-2">
                <Label>Employment Type: </Label>
                <Select onValueChange={(value) => {}}>
                  <SelectTrigger id="jobType">
                    <SelectValue placeholder="Select job type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Freelance</SelectItem>
                    <SelectItem value="project-based">Project Based</SelectItem>
                  </SelectContent>
                </Select>
              </div>
  
              <div className="grid grid-cols-2 items-center gap-2">
                <Label>Availability to Start: </Label>
                <Select>
                  <SelectTrigger className="">
                    <SelectValue placeholder="Select your availability to start" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="immediate">Immediate</SelectItem>
                      <SelectItem value="2-weeks">After 2 weeks</SelectItem>
                      <SelectItem value="1-month">After 1 month</SelectItem>
                      <SelectItem value="2-months">After 2 months</SelectItem>
                      <SelectItem value="3-months">After 3 months</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
  
            {/* column 2 */}
  
            <div className="flex flex-col gap-3 w-full">
              <h3 className="text-center text-lg font-semibold mb-2">Job</h3>
              {/* <div className="grid grid-cols-messages-grid items-center gap-2">
              <Label>Language Spoken: </Label>
              <Input type="text" />
            </div> */}
              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Job: </Label>
                <Input type="text" placeholder="Enter keywords..." />
              </div>
  
              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Industry: </Label>
                <ComboBoxIndustry placeholderVal={"Enter Industry"} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline">Clear All Filters</Button>
            <Button>Apply Filters</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
    );
  };
  
  export default AdvanceSearchDialog;
  