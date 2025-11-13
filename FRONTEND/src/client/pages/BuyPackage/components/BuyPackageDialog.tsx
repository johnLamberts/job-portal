// import { Button } from "@/components/ui/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogFooter,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import { Label } from "@/components/ui/label";
// import {
//   BetweenVerticalStart,
//   BriefcaseBusiness,
//   DollarSign,
//   Mail,
//   Video,
// } from "lucide-react";
// import { DialogDescription } from "@radix-ui/react-dialog";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import { IPaymentRequest } from "@/models/clientModels/Payments/IPaymentRequest";
// import { useMutation } from "@tanstack/react-query";
// import {_paymentService} from "@/services/client/PaymentService";

// interface Package {
//   id: number;
//   name: string;
//   monthValidity: number;
//   noOfJobAdCredits: number;
//   noOfScoutEmailCredits: number;
//   noOfBannerAdCredits: number;
//   noOfVideoAdCredits: number;
//   price: number;
// }

// interface BuyPackageDialog {
//   isOpen: boolean;
//   onOpenChange: (open: boolean) => void;
//   packageInfo: Package | null;
// }

// const BuyPackageDialog = ({
//   isOpen,
//   onOpenChange,
//   packageInfo,
// }: BuyPackageDialog) => {
//   const getDialogStyle = (packageType: string | undefined) => {
//     if (packageType?.toLowerCase() === "basic") {
//       return "bg-stone-200 text-primary-foreground border-stone-500";
//     } else if (packageType?.toLowerCase() === "standard") {
//       return "bg-cyan-50 text-primary-foreground border-cyan-500";
//     } else {
//       return "bg-amber-50 text-primary-foreground border-amber-500";
//     }
//   };

//   const handleCreatePayment = () => {
//     const newPaymnent: IPaymentRequest = {
//       ReferenceId: `GCASH-${packageInfo?.name}`,
//       Currency: "PHP",
//       Amount: packageInfo?.price ?? 0
//     }
//     console.log(newPaymnent);
//     mutation.mutate(newPaymnent);
//   }

//   const mutation = useMutation({
//     mutationFn: _paymentService.createPayment,
//     onSuccess: async (response) => {
//       console.log(response);
//       if (response.actions && response.actions.desktop_web_checkout_url) {
//         window.location.href = response.actions.desktop_web_checkout_url;
//       }
//     },
//     onError:(error:any)=> {
//       console.log(error.message);
//     }
//   })

//   return (
//       <Dialog open={isOpen} onOpenChange={onOpenChange}>
//       <DialogContent
//         className={`p-6 max-w-lg rounded ${getDialogStyle(packageInfo?.name)}`}
//       >
//         <DialogTitle className="text-xl">Buy Package</DialogTitle>
//         <div className="grid grid-cols-2 gap-2">
//           {/* <DialogDescription className="text-base text-muted-foreground">
//             Package ID: {packageInfo?.id}
//           </DialogDescription> */}
//           <div className="flex justify-center ">
//             <div className="grid grid-cols-2 gap-2 items-center font-medium">
//               <DialogDescription className="text-base ">
//                 Package Type:{" "}
//               </DialogDescription>

//               <Badge className="w-fit border border-neutral-400">
//                 {packageInfo?.name}
//               </Badge>
//             </div>
//           </div>

//           <div className="flex justify-center">
//             <div className="grid grid-cols-2 gap-2 font-medium">
//               <DialogDescription className="text-base ">
//                 Validity:{" "}
//               </DialogDescription>

//               <Badge className="w-fit border border-neutral-400">
//                 {packageInfo?.monthValidity}{" "}
//                 {packageInfo != null && packageInfo.monthValidity > 1
//                   ? "months"
//                   : "month"}
//               </Badge>
//             </div>
//           </div>
//         </div>

//         <Separator className="my-3 bg-neutral-400" />

//         {/* Package Form */}
//         <form className="space-y-4 text-foreground w-[90%] mx-auto">
//           {/* Package Credits Information */}
//           <div className="flex justify-between items-center">
//             <Label
//               htmlFor="jobAdCredits"
//               className="text-sm font-semibold  flex gap-3"
//             >
//               <BriefcaseBusiness size={24} />
//               No. of Job Ad Credits:
//             </Label>
//             <div className="font-bold text-neutral-600">
//               {packageInfo?.noOfJobAdCredits}
//             </div>
//             {/* <Input
//               id="jobAdCredits"
//               type="number"
//               defaultValue={packageInfo?.noOfJobAdCredits}
//               readOnly
//               className="w-3/12 text-end mt-1 p-2 border border-neutral-400 rounded"
//             /> */}
//           </div>

//           <div className="flex justify-between items-center">
//             <Label
//               htmlFor="scoutEmailCredits"
//               className="text-sm font-semibold  flex gap-3"
//             >
//               <Mail size={24} />
//               No. of Scout Email Credits:
//             </Label>

//             <div className="font-bold text-neutral-600">
//               {packageInfo?.noOfScoutEmailCredits}
//             </div>
//             {/* <Input
//               id="scoutEmailCredits"
//               type="number"
//               defaultValue={packageInfo?.noOfScoutEmailCredits}
//               readOnly
//               className="w-3/12 text-end mt-1 p-2 border border-neutral-400 rounded"
//             /> */}
//           </div>

//           <div className="flex justify-between items-center">
//             <Label
//               htmlFor="bannerAdCredits"
//               className="text-sm font-semibold  flex gap-3"
//             >
//               <BetweenVerticalStart size={24} />
//               No. of Banner Ad Credits:
//             </Label>
//             <div className="font-bold text-neutral-600">
//               {packageInfo?.noOfBannerAdCredits}
//             </div>
//             {/* <Input
//               id="bannerAdCredits"
//               type="number"
//               defaultValue={packageInfo?.noOfBannerAdCredits}
//               readOnly
//               className="w-3/12 text-end mt-1 p-2 border border-neutral-400 rounded"
//             /> */}
//           </div>

//           <div className="flex justify-between items-center">
//             <Label
//               htmlFor="videoAdCredits"
//               className="text-sm font-semibold  flex gap-3"
//             >
//               <Video size={24} />
//               No. of Video Ad Credits:
//             </Label>
//             <div className="font-bold text-neutral-600">
//               {packageInfo?.noOfVideoAdCredits}
//             </div>
//             {/* <Input
//               id="videoAdCredits"
//               type="number"
//               defaultValue={packageInfo?.noOfVideoAdCredits}
//               readOnly
//               className="w-3/12 text-end mt-1 p-2 border border-neutral-400 rounded"
//             /> */}
//           </div>

//           {/* Package Price */}
//           <div className="flex justify-between items-center">
//             <Label
//               htmlFor="price"
//               className="text-sm font-semibold  flex gap-3"
//             >
//               <DollarSign size={24} />
//               Price:
//             </Label>
//             <div className="font-bold text-neutral-600">
//               {new Intl.NumberFormat("en-US", {
//                 style: "currency",
//                 currency: "USD",
//               }).format(packageInfo?.price)}
//             </div>
//             {/* <Input
//               id="price"
//               type="number"
//               defaultValue={packageInfo?.price}
//               readOnly
//               className="w-3/12 text-end mt-1 p-2 border border-neutral-400 rounded"
//             /> */}
//           </div>

//           <DialogFooter>
//             {/* Send and Cancel Buttons */}
//             <div className="flex justify-end space-x-2 mt-6">
//               <Button
//                 variant="outline"
//                 className="border border-neutral-600"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   onOpenChange(false);
//                 }}
//               >
//                 Cancel
//               </Button>
//               {/* Alert Dialog Confirmation */}
//               <Button
//                 variant="default"
//                 className="border border-neutral-600"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   handleCreatePayment();
//                   // /* Logic to send email */
//                   // onOpenChange(false);
//                 }}
//               >
//                 Buy Now
//               </Button>
//             </div>
//           </DialogFooter>
//         </form>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default BuyPackageDialog;
// hindi na ginagamit to
