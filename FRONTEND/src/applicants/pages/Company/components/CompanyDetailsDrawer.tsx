import { Button } from "@/components/ui/button";
import CompanyDetails from "./CompanyDetails";
import { IHiringCompaniesResponse } from "@/models/applicantModels/IHiringCompanies";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
} from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  selectedCompany: IHiringCompaniesResponse;
};

const CompanyDetailsDrawer = ({
  isOpen,
  onOpenChange,
  selectedCompany,
}: Props) => {
  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent>
        {/* <DrawerHeader> */}
        {/*   <DrawerTitle>Company Details</DrawerTitle> */}
        {/* </DrawerHeader> */}
        <ScrollArea viewportRef={null}>
          <div className="h-[calc(100vh-75px)]">
            <div className="grid gap-4 px-4 h-full">
              <CompanyDetails
                selectedCompany={selectedCompany}
                className="h-full"
              />
            </div>
          </div>
        </ScrollArea>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default CompanyDetailsDrawer;
