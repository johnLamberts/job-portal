import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/helpers/dateFormatter";
import { ICustomizedPackageTable } from "@/models/adminModels/ICustomizedPackage";
import { QueryParams } from "@/models/adminModels/queryparams";
import {
  deleteCustomizedPackage,
  generateHistoryExcel,
  getCustomizedPackages,
} from "@/services/admin/customizedpackage/customized-package-service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Pencil, PlusCircle, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import CreateCustomPackageDialog from "./components/CreateCustomPackageDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { useFilter } from "@/admin/hooks/useFilter";
import { useNavigate } from "react-router-dom";
import UpdateCustomPackageDialog from "./components/UpdateCustomPackageDialog";
import { toast } from "sonner";
import ConfirmationDialog from "@/admin/shared/ConfirmationDialog";
import { format } from "date-fns";
import LoginDialog from "@/admin/shared/LoginDialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
const CustomizedPackages = () => {
  const [open, setOpen] = useState<boolean>(false);
  const [isTempLogin, setTempLogin] = useState<boolean>(false);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(true);
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState<boolean>(false);
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);
  const [updateOpen, setUpdateOpen] = useState<boolean>(false);

  const [filterValue, setFilterValue] = useState<string>("");
  const [selectedRow, setSelectedRow] = useState<number>(0);
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("createDate");
  const { searchTerm, triggerFilter, handleFilter } = useFilter("", () =>
    handlePageChange(0)
  );
  const [checkedRows, setCheckedRows] = useState(new Map());
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
  });

  const { data: customizedPackagesData, isLoading } = useQuery({
    queryKey: ["customizedPackages", { queryParams }],
    queryFn: () => getCustomizedPackages(queryParams),
    enabled: !!queryParams,
    refetchInterval: 5000,
  });
  const navigate = useNavigate();
  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page + 1, // convert 0-indexed page to 1-indexed for the API
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  const handleCheckAll = (value, table) => {
    setCheckedRows((prevCheckedRows) => {
      const updatedCheckedRows = new Map(prevCheckedRows);

      if (value) {
        // Add all rows from the current page using companyEmail as the key
        table.getRowModel().rows.forEach((row) => {
          updatedCheckedRows.set(row.original.customizedPackageId, {
            customizedPackageId: row.original.customizedPackageId,
          });
        });
      } else {
        // Remove all rows from the current page
        table.getRowModel().rows.forEach((row) => {
          updatedCheckedRows.delete(row.original.customizedPackageId);
        });
      }

      return updatedCheckedRows; // Persist selected rows across pages
    });
  };

  const handleCheckSingle = (value, row) => {
    setCheckedRows((prevCheckedRows) => {
      const updatedCheckedRows = new Map(prevCheckedRows);

      if (value) {
        updatedCheckedRows.set(row.original.customizedPackageId, {
          customizedPackageId: row.original.customizedPackageId,
        });
      } else {
        updatedCheckedRows.delete(row.original.customizedPackageId);
      }

      return updatedCheckedRows;
    });
  };
  const handleDownloadExcel = () => {
    // const selectedIds = Array.from(checkedRows.keys());
    // console.log(selectedIds);
    generateExcelMutation.mutate();
  };
  const generateExcelMutation = useMutation({
    onMutate: () => {
      toast.loading("Generating Excel file...", {
        id: "generate-excel",
      });
    },

    mutationFn: () => generateHistoryExcel(),
    onSuccess: ({ data, headers }) => {
      if (data instanceof ArrayBuffer) {
        const blob = new Blob([data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        console.log("Blob", blob);
        // Extract filename from Content-Disposition header
        let filename = "customized_packages.xlsx"; // Default filename
        const contentDisposition = headers["content-disposition"];

        if (contentDisposition) {
          const match = contentDisposition.match(/filename="(.+?)"/);
          if (match && match[1]) {
            filename = match[1];
          }
        }

        // Create a Blob URL and trigger download
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        console.error("Error: Data received is not a valid ArrayBuffer");
      }
      toast.dismiss("generate-excel");
    },
    onError: (error: any) => {
      toast.dismiss("generate-excel");
      toast.error(
        error?.response?.data?.message || "Failed to generate Excel file."
      );
    },
  });
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    onMutate: () => {
      toast.loading("Deleting customized package...", {
        id: "delete-customized-package",
      });
    },
    mutationFn: (customizedPackageId: number) =>
      deleteCustomizedPackage(customizedPackageId),
    onSuccess: (success: any) => {
      queryClient.invalidateQueries({ queryKey: ["customizedPackages"] });
      queryClient.refetchQueries({ queryKey: ["customizedPackages"] });
      toast.dismiss("delete-customized-package");
      toast.success(success?.message);
      // Refetch or update the data after deletion
    },
    onError: (error: any) => {
      toast.dismiss("delete-customized-package");
      toast.error(
        error?.response?.data?.message || "Failed to delete customized package."
      );
    },
  });
  const handleDelete = async (customizedPackageId: number) => {
    const isConfirmed = await confirmSubmission();
    console.log("isConfirmed", customizedPackageId, isConfirmed);
    if (isConfirmed) {
      deleteMutation.mutate(customizedPackageId);
    }
  };
  const confirmSubmission = () => {
    return new Promise<boolean>((resolve) => {
      setConfirmResolve(() => resolve);
      setIsConfirmationDialogOpen(true);
    });
  };
  const handleConfirm = (confirmed: boolean) => {
    //console.log("User confirmed:", confirmed);
    if (confirmResolve) {
      confirmResolve(confirmed);
      setConfirmResolve(null);
    }
    setIsConfirmationDialogOpen(false);
  };
  const columns: ColumnDef<ICustomizedPackageTable, unknown>[] = [
    // {
    //   id: "checkbox",
    //   header: ({ table }) => (
    //     <Checkbox
    //       checked={table
    //         .getRowModel()
    //         .rows.every((row) =>
    //           checkedRows.has(row.original.customizedPackageId)
    //         )}
    //       onCheckedChange={(value) => handleCheckAll(value, table)}
    //     />
    //   ),
    //   cell: ({ row }) => (
    //     <Checkbox
    //       checked={checkedRows.has(row.original.customizedPackageId)}
    //       onCheckedChange={(value) => handleCheckSingle(value, row)}
    //     />
    //   ),
    // },

    {
      accessorKey: "customizedPackageId",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("customizedPackageId");
            setSortOrder(newSortOrder);
          }}
        >
          ID
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "createDate",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("createDate");
            setSortOrder(newSortOrder);
          }}
        >
          Date Created
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const formattedDate = row.original.createDate;
        return formatDate(formattedDate);
      },
    },
    {
      accessorKey: "clientName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("companyName");
            setSortOrder(newSortOrder);
          }}
        >
          Company Name
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "membership",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("membership");
            setSortOrder(newSortOrder);
          }}
        >
          Membership
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const membership = row.original.membership as
          | "Bronze"
          | "Silver"
          | "Gold"
          | "Default";
        const membershipStyles = {
          Bronze: {
            wrapper: "",
            text: "font-semibold text-amber-700 tracking-wide",
          },
          Silver: {
            wrapper: "",
            text: "font-semibold text-gray-500 tracking-wide",
          },
          Gold: {
            wrapper: "",
            text: "font-semibold text-yellow-500 tracking-wide",
          },
          Default: {
            wrapper: "rounded-2xl px-3 py-1 bg-gray-200 text-center shadow-sm",
            text: "text-gray-700 font-semibold tracking-wide",
          },
        };

        const { wrapper, text } =
          membershipStyles[membership] || membershipStyles["Default"];

        return (
          <div className={wrapper}>
            <span className={text}>{membership}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "jobAdCredits",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("jobAdCredits");
            setSortOrder(newSortOrder);
          }}
        >
          Job
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "scoutEmailCredits",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("scoutEmailCredits");
            setSortOrder(newSortOrder);
          }}
        >
          Scout
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "bannerAdCredits",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("bannerAdCredits");
            setSortOrder(newSortOrder);
          }}
        >
          Banner
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "videoAdCredits",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("videoAdCredits");
            setSortOrder(newSortOrder);
          }}
        >
          Video
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "schedulePlanToUpdate",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("schedulePlanToUpdate");
            setSortOrder(newSortOrder);
          }}
        >
          Start Date Time
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const schedulePlanToUpdate = row.original.schedulePlanToUpdate;

        return (
          <div>
            {schedulePlanToUpdate
              ? format(new Date(schedulePlanToUpdate), "MM/dd/yyyy hh:mm a")
              : ""}
          </div>
        );
      },
    },
    {
      accessorKey: "endDateTime",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("EndDateTime");
            setSortOrder(newSortOrder);
          }}
        >
          End Date Time
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const endDateTime = row.original.endDateTime;

        return (
          <div>
            {endDateTime
              ? format(new Date(endDateTime), "MM/dd/yyyy hh:mm a")
              : ""}
          </div>
        );
      },
    },
    {
      accessorKey: "amountWithVat",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("amountWithVat");
            setSortOrder(newSortOrder);
          }}
        >
          Amount incl. VAT
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "isProcessed",
      header: ({ column }) => (
        <Label className="text-nowrap font-bold">
          Status
          {/* <ArrowUpDown className="inline-block ml-2 h-4 w-4" /> */}
        </Label>
      ),
      cell: ({ row }) => {
        const isProcessed = row.original.isProcessed;

        if (isProcessed == false) {
          return (
            <span className="text-red-500 font-semibold">
              Not yet reflected
            </span>
          );
        } else {
          return <span className="text-blue-500 font-semibold">Reflected</span>;
        }
      },
    },
    {
      accessorKey: "action",
      header: ({ column }) => (
        <Label className="text-nowrap cursor-pointer font-bold">
          Action
          {/* <ArrowUpDown className="inline-block ml-2 h-4 w-4" /> */}
        </Label>
      ),
      cell: ({ row }) => {
        const rowId = row.original.customizedPackageId;
        return (
          <div className="flex flex-1 space-x-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="default"
                    onClick={() => {
                      setSelectedRow(rowId);
                      setUpdateOpen(true);
                    }}
                  >
                    <Pencil />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Update</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setSelectedRow(rowId);
                      handleDelete(rowId);
                    }}
                  >
                    <Trash />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Delete</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
  ];
  // useEffect(() => {
  //   const tempToken = localStorage.getItem("tempToken");

  //   if (tempToken) {
  //     setTempLogin(true);
  //   } else if (!tempToken && isTempLogin) {
  //     setTempLogin(false);
  //     setOpen(true);
  //   }
  // }, []);

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-start mb-4 p-1">
        <h2 className="text-xl font-bold">Customized Packages</h2>
      </div>
      <div className="flex justify-between items-end mb-4">
        <div className="flex items-center gap-1">
          <Input
            placeholder="Filter Companies..."
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleFilter(filterValue);
              }
            }}
          />
          <Button
            onClick={(e) => {
              e.preventDefault();
              handleFilter(filterValue);
            }}
          >
            <MagnifyingGlassIcon />
          </Button>
          <Button
            onClick={(e) => {
              e.preventDefault();
              handleDownloadExcel();
            }}
          >
            Extract Data
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={() => setOpen(true)}>
            <PlusCircle /> Create Custom Package
          </Button>
          <Button
            onClick={() =>
              navigate("/admin/plan-and-packages/customized-packages/history")
            }
          >
            History
          </Button>
        </div>
      </div>
      <div className="admin-table-wrapper">
        <div className="admin-table">
          <DataTableAdmin
            data={customizedPackagesData?.items || []}
            columns={columns}
            isLoading={isLoading}
            sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
            pageCount={customizedPackagesData?.totalPages || 0}
            onSortingChange={(newSorting) => {
              if (newSorting.length) {
                setSortBy(newSorting[0].id);
                setSortOrder(newSorting[0].desc ? "desc" : "asc");
              }
            }}
            pagination={{
              pageSize: pageSize,
              pageIndex: page,
              pageCount: customizedPackagesData?.totalPages || 1,
              hasNextPage: customizedPackagesData?.hasNextPage || false,
              hasPreviousPage: customizedPackagesData?.hasPreviousPage || false,
            }}
            onPageSizeChange={handlePageSizeChange}
            onPageIndexChange={handlePageChange}
            tableHeight={"h-[calc(125vh-390px)]"}
          />
        </div>
      </div>

      <CreateCustomPackageDialog open={open} onOpenChange={setOpen} />
      <UpdateCustomPackageDialog
        open={updateOpen}
        onOpenChange={setUpdateOpen}
        customPackageId={selectedRow}
      />
      {isConfirmationDialogOpen && (
        <ConfirmationDialog
          isOpen={isConfirmationDialogOpen}
          onOpenChange={setIsConfirmationDialogOpen}
          onConfirm={handleConfirm}
          description={`Are you sure you want to delete this customized package?`}
        />
      )}

      <LoginDialog
        open={isLoginDialogOpen}
        onOpenChange={setIsLoginDialogOpen}
        title="Login to Banner Ad Single Purchase"
      />
    </div>
  );
};
export default CustomizedPackages;
