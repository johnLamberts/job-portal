
import {
  Dialog,
  DialogContent,

} from "@/components/ui/dialog"
import exampleImage from '@/assets/SAMPLE RESUME.png'
import { ScrollArea } from "@/components/ui/scroll-area"

type Props = {
    isOpen: boolean;
    onOpenChange: (open:boolean) => void;
}

const ScoutResumePreview = ({isOpen, onOpenChange}: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
    
    <DialogContent className="h-[calc(100vh-20px)]   p-2">
        {/* <ScrollArea className="h-[calc(100vh-40px)]"> */}
            <div className="h-[calc(100vh-30px)] rounded bg-contain bg-center bg-no-repeat"   style={{
                backgroundImage: `url("images/SAMPLE RESUME.png")`,
            }}>
                
            </div>
        {/* </ScrollArea> */}
        
        
   
    </DialogContent>
  </Dialog>
  )
}

export default ScoutResumePreview