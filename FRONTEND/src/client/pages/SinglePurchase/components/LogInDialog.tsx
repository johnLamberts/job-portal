import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package } from 'lucide-react';


interface LoginInfo {
    userName: string;
    password: string;
}

interface LoginDialogProps{
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;    
    onAuthorize: (isAuthorize: boolean) => void;
}

const LogInDialog = ({isOpen, onOpenChange, onAuthorize}: LoginDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle className="text-center flex justify-center items-center gap-3">
            <Package size={24}/>
            Log In to Single Purchase Master</DialogTitle>
        
            {/* Package Form */}
            <form className="flex flex-col items-center space-y-4 text-foreground">
                {/* Package Credits Information */}
                <div className="">
                    <Label htmlFor="username" className="text-sm font-medium text-muted-foreground">                        
                        Username
                    </Label>
                    <Input
                        id="username"
                        type="text"                                        
                        className="w-[400px] mt-1 p-2 border rounded"
                    />
                </div>

                <div className="">
                    <Label htmlFor="password" className="text-sm font-medium text-muted-foreground">                        
                        Password
                    </Label>
                    <Input
                        id="password"
                        type="password"                                        
                        className="w-[400px] mt-1 p-2 border rounded"
                    />
                </div>
                
            
            <DialogFooter className='w-full'>
                    {/* Send and Cancel Buttons */}
                <div className="flex justify-end space-x-2 mt-6">                
                        {/* Alert Dialog Confirmation */}        
                <Button variant="default" className='w-full' onClick={(e) => {
                    e.preventDefault()
                    /* Logic to send email */
                    onAuthorize(true);
                    onOpenChange(false)
                    }}>
                    Log In
                </Button>
                </div>
            </DialogFooter>
                
            </form>


    </DialogContent>    

    </Dialog>
  )
}

export default LogInDialog