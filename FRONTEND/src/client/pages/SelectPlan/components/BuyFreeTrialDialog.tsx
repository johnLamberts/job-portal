import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label";
import { BetweenVerticalStart, BriefcaseBusiness, DollarSign, Mail, Video } from "lucide-react"
import { DialogDescription } from "@radix-ui/react-dialog";

type Props = {
  isOpen: boolean;
  onOpenChange: (open:boolean) => void;
}

const BuyFreeTrialDialog = ({isOpen, onOpenChange}: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
    <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
    <DialogTitle>Get your 30-days Free Trial</DialogTitle>
    <div className="flex flex-col gap-1">        
        <DialogDescription className="text-base text-muted-foreground">Package Name: Free Trial</DialogDescription>
        <DialogDescription className="text-base text-muted-foreground">Validity: 30 days</DialogDescription>
    </div>        
        {/* Package Form */}
        <form className="space-y-4 text-foreground">
                        

            {/* Package Credits Information */}
            <div className="flex justify-between items-center">
                <Label htmlFor="jobAdCredits" className="text-sm font-medium text-muted-foreground flex gap-3">
                    <BriefcaseBusiness size={24}/>
                    No. of Job Ad Credits:
                </Label>
                <Input
                    id="jobAdCredits"
                    type="number"  
                    readOnly              
                    defaultValue={2}
                    className="w-3/12 mt-1 p-2 border rounded"
                />
            </div>

            <div className="flex justify-between items-center">
                <Label htmlFor="scoutEmailCredits" className="text-sm font-medium text-muted-foreground flex gap-3">
                    <Mail size={24}/>
                    No. of Scout Email Credits:
                </Label>
                <Input
                    id="scoutEmailCredits"
                    type="number"  
                    readOnly              
                    defaultValue={5}
                    className="w-3/12 mt-1 p-2 border rounded"
                />
            </div>

            <div className="flex justify-between items-center">
                <Label htmlFor="bannerAdCredits" className="text-sm font-medium text-muted-foreground flex gap-3">
                <BetweenVerticalStart size={24}/>
                    No. of Banner Ad Credits:
                </Label>
                <Input
                    id="bannerAdCredits"
                    type="number"                
                    readOnly              
                    defaultValue={0}
                    className="w-3/12 mt-1 p-2 border rounded"
                />
            </div>

            <div className="flex justify-between items-center">
                <Label htmlFor="videoAdCredits" className="text-sm font-medium text-muted-foreground flex gap-3">
                    <Video size={24}/>
                    No. of Video Ad Credits:
                </Label>
                <Input
                    id="videoAdCredits"
                    readOnly              
                    defaultValue={0}
                    className="w-3/12 mt-1 p-2 border rounded"
                />
            </div>                
          
          <DialogFooter>
                {/* Send and Cancel Buttons */}
            <div className="flex justify-end space-x-2 mt-6">
            <Button variant="ghost" onClick={(e) => { 
                    e.preventDefault()
                    onOpenChange(false)
                    }}>                        
                    Cancel
                </Button>
                    {/* Alert Dialog Confirmation */}        
            <Button variant="default" onClick={(e) => {
                e.preventDefault()
                /* Logic to send email */
                onOpenChange(false)
                }}>
                Get Now
            </Button>
            </div>
          </DialogFooter>
            
        </form>


</DialogContent>    

</Dialog>
  )
}

export default BuyFreeTrialDialog