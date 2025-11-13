import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import AlertConfirmationDialog from './AlertConfirmationDialog';
import { Client } from '@/models/ClientModel';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { FormControl, FormItem, FormLabel } from '@/components/ui/form';


type Props = {
    isOpen: boolean;
    onOpenChange: (open:boolean) => void;
    clientDetail: Client | null;
}

const UpdateAuthorizationDialog = ({isOpen, onOpenChange, clientDetail}: Props) => {
    const[isAlertConfirmationOpen, setIsAlertConfirmationOpen] = useState(false);
    if(clientDetail === null){
        onOpenChange(false);
    }
    else{
        return (
            <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="p-6 max-w-xl rounded bg-background shadow-sm shadow-accent border border-accent">
            <DialogTitle>Credit Authorization for {clientDetail.companyName}</DialogTitle>
        
                {/* Upload Document Form */}
        <form className=" mt-4 text-foreground">
            <div className='grid grid-cols-3 mb-5 text-primary-foreground bg-primary py-1 rounded-lg font-semibold'>
                <div className='flex justify-center'>
                    <DialogHeader>Packages</DialogHeader>
                </div>
                
                <div className='flex justify-center'>
                <DialogHeader>No Access</DialogHeader>
                </div>
                
                <div className='flex justify-center'>
                <DialogHeader>Read & Write Access</DialogHeader>
                </div>
                
            </div>
        
            <div className='flex flex-col gap-y-7'>            
                <RadioGroup                  
                        defaultValue="no-access"                  
                        className='grid grid-cols-3 justify-center'
                    >
                        <div className='flex justify-center'>
                            <Label htmlFor="ScoutEmailAccess" className="text-sm font-medium text-muted-foreground">
                                Scout Email
                            </Label>
                        </div>

                        <div className='flex justify-center'>
                            <RadioGroupItem value="no-access" id="r1" className='text-foreground border-black'/>
                        </div>
                        
                        <div className='flex justify-center'>
                            <RadioGroupItem value="read-write-access" id="r2" className='text-foreground border-black'/>                
                        </div>
                        
                </RadioGroup>

                <RadioGroup                  
                        defaultValue="no-access"                  
                        className='grid grid-cols-3 justify-center items-center'
                    >

                      <div className='flex justify-center'>
                            <Label htmlFor="ScoutEmailAccess" className="text-sm font-medium text-muted-foreground ">
                                Applicant Profile View
                            </Label>
                        </div>

                        <div className='flex justify-center'>
                            <RadioGroupItem value="no-access" id="r1" className='text-foreground border-black'/>
                        </div>
                        
                        <div className='flex justify-center'>
                            <RadioGroupItem value="read-write-access" id="r2" className='text-foreground border-black'/>                
                        </div>             
                </RadioGroup>

                <RadioGroup                  
                        defaultValue="no-access"                  
                        className='grid grid-cols-3'
                    >
                        <div className='flex justify-center'>
                            <Label htmlFor="ScoutEmailAccess" className="text-sm font-medium text-muted-foreground">
                                Posting of Jobs
                            </Label>
                        </div>

                        <div className='flex justify-center'>
                            <RadioGroupItem value="no-access" id="r1" className='text-foreground border-black'/>
                        </div>
                        
                        <div className='flex justify-center'>
                            <RadioGroupItem value="read-write-access" id="r2" className='text-foreground border-black'/>                
                        </div>
                </RadioGroup>

                <RadioGroup                  
                        defaultValue="no-access"                  
                        className='grid grid-cols-3'
                    >
                       <div className='flex justify-center'>
                            <Label htmlFor="ScoutEmailAccess" className="text-sm font-medium text-muted-foreground">
                                Banner Advertisement
                            </Label>
                        </div>

                        <div className='flex justify-center'>
                            <RadioGroupItem value="no-access" id="r1" className='text-foreground border-black'/>
                        </div>
                        
                        <div className='flex justify-center'>
                            <RadioGroupItem value="read-write-access" id="r2" className='text-foreground border-black'/>                
                        </div>     
                </RadioGroup>

                <RadioGroup                  
                        defaultValue="no-access"                  
                        className='grid grid-cols-3'
                    >
                    <div className='flex justify-center'>
                            <Label htmlFor="ScoutEmailAccess" className="text-sm font-medium text-muted-foreground">
                                Video Advertisement
                            </Label>
                        </div>

                        <div className='flex justify-center'>
                            <RadioGroupItem value="no-access" id="r1" className='text-foreground border-black'/>
                        </div>
                        
                        <div className='flex justify-center'>
                            <RadioGroupItem value="read-write-access" id="r2" className='text-foreground border-black'/>                
                        </div>  
                </RadioGroup>


                {/* <RadioGroup                  
                        defaultValue="no-access"                  
                        className='grid grid-cols-3'
                    >
                        <Label htmlFor="ScoutEmailAccess" className="text-sm font-medium text-muted-foreground">
                            Scout Email
                        </Label>
        
                        <RadioGroupItem value="no-access" id="r1" className='text-foreground border-border'/>
        
                        <RadioGroupItem value="read-write-access" id="r2" className='text-foreground border-border'/>                
                </RadioGroup> */}
            </div>

            <DialogFooter className="flex justify-end space-x-2 mt-10">
                <Button variant="outline" onClick={(e) => {
                    e.preventDefault()
                    onOpenChange(false)
                }}>Cancel</Button>
                <Button onClick={(e) => {
                    e.preventDefault()
                    setIsAlertConfirmationOpen(true)}} >Save</Button>
            </DialogFooter>
            
        </form>
        <AlertConfirmationDialog isOpen={isAlertConfirmationOpen} onOpenChange={setIsAlertConfirmationOpen}/>
        </DialogContent>    
        </Dialog>
        )
    }
    
}

export default UpdateAuthorizationDialog