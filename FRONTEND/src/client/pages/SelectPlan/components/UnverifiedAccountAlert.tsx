import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import React from 'react'
import { Button } from '@/components/ui/button'

type Props = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onVerify: () => void;
}

const UnverifiedAccountAlert = ({isOpen, onOpenChange, onVerify}: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>    
    <DialogContent className="">
      <DialogHeader>
        <DialogTitle>Account Verification</DialogTitle>
        {/* <DialogDescription>
          Verify your account to avail selected plan
        </DialogDescription> */}
      </DialogHeader>
      <DialogDescription>
        You need to verify your account before availing our plans.
      </DialogDescription>
      <DialogFooter>
        <Button variant="outline" onClick={(()=>onOpenChange(false))}>Cancel</Button>
        <Button onClick={()=>{
            onOpenChange(false)
            onVerify()}}>Verify Account</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
  )
}

export default UnverifiedAccountAlert