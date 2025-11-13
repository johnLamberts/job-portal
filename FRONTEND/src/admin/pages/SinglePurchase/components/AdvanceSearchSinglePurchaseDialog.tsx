import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Refresh from "@mui/icons-material/Refresh";
import { Search } from "lucide-react";
import { useState } from "react";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilters: (filters: any) => void;
};
const AdvanceSearchSinglePurchaseDialog = ({
  isOpen,
  onOpenChange,
  onApplyFilters,
}: Props) => {
  const initFilters = {
    featureType: "",
    featureCredits: 0,
    validityInMonths: "",
    price: 0,
    vat: 0,
    contentModified: "",
    updatedBy: "",
    updatedDate: "",
  };
  const [filters, setFilters] = useState(initFilters);

  const handleClearFilters = () => {
    setFilters(initFilters);
    onApplyFilters(initFilters);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFilters((prev) => ({ ...prev, [id]: value }));
  };

  // Handle select component separately
  const handleSelectChange = (field: string, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Advance Search</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-11 mb-4">
          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="flex flex-col">
              <Label
                htmlFor="featureType"
                className="text-sm font-medium text-muted-foreground"
              >
                Feature Type
              </Label>
              <Select
                value={filters.featureType}
                onValueChange={(value) =>
                  handleSelectChange("featureType", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Feature Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Banner Ad">Banner Ad</SelectItem>
                  <SelectItem value="Video Ad">Video Ad</SelectItem>
                  <SelectItem value="Job Ad">Job Ad</SelectItem>
                  <SelectItem value="Scout Email">Scout Email</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col">
              <Label
                htmlFor="featureCredits"
                className="text-sm font-medium text-muted-foreground"
              >
                Feature Credit
              </Label>
              <Input
                id="featureCredits"
                type="number"
                value={filters.featureCredits}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col">
              <Label
                htmlFor="validityInMonths"
                className="text-sm font-medium text-muted-foreground"
              >
                Package Validity
              </Label>
              <Select
                value={filters.validityInMonths}
                onValueChange={(value) =>
                  handleSelectChange("validityInMonths", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Validity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Month</SelectItem>
                  <SelectItem value="3">3 Months</SelectItem>
                  <SelectItem value="6">6 Months</SelectItem>
                  <SelectItem value="12">12 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col">
              <Label
                htmlFor="price"
                className="text-sm font-medium text-muted-foreground"
              >
                Price
              </Label>
              <Input
                id="price"
                type="number"
                value={filters.price}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col">
              <Label
                htmlFor="vat"
                className="text-sm font-medium text-muted-foreground"
              >
                VAT
              </Label>
              <Input
                id="vat"
                type="number"
                value={filters.vat}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col">
              <Label
                htmlFor="contentModified"
                className="text-sm font-medium text-muted-foreground"
              >
                Content Modified
              </Label>
              <Input
                id="contentModified"
                type="text"
                value={filters.contentModified}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col">
              <Label
                htmlFor="updatedBy"
                className="text-sm font-medium text-muted-foreground"
              >
                Updated By
              </Label>
              <Input
                id="updatedBy"
                type="text"
                value={filters.updatedBy}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col">
              <Label
                htmlFor="updatedDate"
                className="text-sm font-medium text-muted-foreground"
              >
                Updated Date
              </Label>
              <Input
                id="updatedDate"
                type="date"
                className="display"
                style={{ display: "block" }}
                value={filters.updatedDate}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="destructive" onClick={handleClearFilters}>
            <Refresh /> Reset
          </Button>

          <Button
            variant="default"
            onClick={() => {
              onApplyFilters(filters);
              onOpenChange(false);
            }}
          >
            <Search /> Search
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AdvanceSearchSinglePurchaseDialog;
