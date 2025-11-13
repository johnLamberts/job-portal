import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useEffect, useState } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import {
  getAllPagesWithAccessById,
  updateCreateAccess,
} from "@/services/admin/usermaster/usermaster"; // Assuming this is your service function
import { Switch } from "@/components/ui/switch";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { QueryClient, useMutation, useQuery } from "@tanstack/react-query";
import { Table, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import React from "react";
import { IPageAuthorization } from "@/models/adminModels/pageauthorization";
import {
  IPageMaster,
  IRequestPageMasterAuthorizationAdminDto,
  ISubPageMaster,
} from "@/models/adminModels/pagemaster";
import { toast } from "sonner";

interface UpdateAccessDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  accountToUpdate: string;
}

const AccessSchema = z.object({
  canReadWrite: z.boolean().optional(),
});

const UpdateAccessDialog = ({
  isOpen,
  onOpenChange,
  accountToUpdate,
}: UpdateAccessDialogProps) => {
  const [pageAuthorizations, setPageAuthorizations] = useState<
    IPageAuthorization[]
  >([]);
  const [localData, setLocalData] = useState<IPageMaster[]>([]);
  type AccessFormValues = z.infer<typeof AccessSchema>;
  const form = useForm<AccessFormValues>({
    resolver: zodResolver(AccessSchema),
    defaultValues: {
      canReadWrite: undefined,
    },
  });
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["pageAccess", accountToUpdate],
    queryFn: () => getAllPagesWithAccessById(accountToUpdate),
    staleTime: 5000,
    enabled: !!accountToUpdate,
  });
  //console.log(data);

  // Step 2: Populate local state when data is fetched
  useEffect(() => {
    if (data) {
      setLocalData(data); // Store the fetched data in local state
    }
  }, [data]);

  // Step 3: Handle the switch toggle
  const handleSwitchChange = (
    id: number,
    value: boolean,
    type: "module" | "subPage"
  ) => {
    // Step 3a: Update page access
    if (type === "module") {
      const updatedPages = localData.map((page) =>
        page.pageMasterId === id ? { ...page, pageAccess: value } : page
      );
      setLocalData(updatedPages); // Update the local state
    } else {
      // Step 3b: Update sub-page access
      const updatedPages = localData.map((page) => ({
        ...page,
        responseSubPageMasterDtos: page.responseSubPageMasterDtos.map(
          (subPage) =>
            subPage.subPageMasterId === id
              ? { ...subPage, subPageAccess: value }
              : subPage
        ),
      }));
      setLocalData(updatedPages); // Update the local state
    }
  };
  const handleSubmit = (e: any, data: AccessFormValues) => {
    e.preventDefault();
    console.log("Form data", data);

    // Map the updated access data to match the RequestPageMasterAuthorizationAdminDto structure
    const updatedAccess: IRequestPageMasterAuthorizationAdminDto[] =
      localData.map((page) => ({
        PageMasterId: page.pageMasterId,
        PageName: page.pageName,
        PageAccess: page.pageAccess, // Directly using the page access state

        // Mapping sub-pages under the page
        RequestSubPageMasterDtos: page.responseSubPageMasterDtos.map(
          (subPage) => ({
            SubPageMasterId: subPage.subPageMasterId,
            SubPageName: subPage.subPageName,
            SubPageAccess: subPage.subPageAccess, // Directly using the sub-page access state
          })
        ),
      }));

    console.log("Mapped Access:", updatedAccess);

    // Trigger the mutation to update or insert the access data
    mutation.mutate({
      updatedAccess, // The transformed updated access data
      userId: accountToUpdate,
    });
  };
  const queryClient = new QueryClient();
  const mutation = useMutation({
    mutationFn: ({
      updatedAccess,
      userId,
    }: {
      updatedAccess: IRequestPageMasterAuthorizationAdminDto[];
      userId: string;
    }) => updateCreateAccess(updatedAccess, userId),
    onMutate: () => {
      toast.loading("Updating access...", { id: "updating-access" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pageAccess", accountToUpdate],
      });
      queryClient.invalidateQueries({
        queryKey: ["pageAccess", accountToUpdate],
      });

      queryClient.invalidateQueries({
        queryKey: ["authorizedPages", accountToUpdate],
      });
      queryClient.invalidateQueries({
        queryKey: ["authorizedPages", accountToUpdate],
      });
      toast.dismiss("updating-access");
      toast.success("Access updated successfully!");
      onOpenChange(false);
    },
    onError: () => {
      toast.success("Error updating access!");
    },
  });
  const resetForm = async () => {
    await refetch();
  };

  // Reset form data every time dialog opens
  useEffect(() => {
    if (isOpen && data) {
      setLocalData(data); // Restore to the latest fetched version
    }
  }, [isOpen, data]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="h-[90vh] p-6 max-w-2xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogHeader>
          <DialogTitle>Update Module Access</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-6 text-foreground">
          <ScrollArea className="h-[70vh]" viewportRef={null}>
            <Table>
              <TableHeader>
                <TableRow className="bg-primary text-white  dark:bg-[hsl(20_8%_12%)]">
                  <TableCell className="font-semibold">
                    Module / Sub-Page
                  </TableCell>
                  <TableCell className="font-semibold text-center">
                    Can Read and Write?
                  </TableCell>
                </TableRow>
              </TableHeader>

              <tbody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center">
                      Loading data...
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center">
                      No page access data available.
                    </TableCell>
                  </TableRow>
                ) : (
                  localData.map((page: IPageMaster, pageIndex: number) => (
                    <React.Fragment key={page.pageMasterId}>
                      {/* Module Row */}
                      <TableRow
                        className={`${
                          pageIndex % 2 === 0
                            ? "bg-gray-50 dark:bg-[hsl(20_8%_12%)]"
                            : "dark:bg-[hsl(20_8%_12%)]"
                        }`}
                      >
                        <TableCell className="font-medium">
                          {page.pageName}
                        </TableCell>
                        <TableCell className="text-center">
                          <Switch
                            checked={page.pageAccess}
                            onCheckedChange={(value) =>
                              handleSwitchChange(
                                page.pageMasterId,
                                value,
                                "module"
                              )
                            }
                            disabled={
                              page?.hasSubModule &&
                              !page?.responseSubPageMasterDtos.length
                            }
                          />
                        </TableCell>
                      </TableRow>

                      {/* Sub-Page Rows */}
                      {page.responseSubPageMasterDtos.length > 0 &&
                        page.responseSubPageMasterDtos.map(
                          (subPage: ISubPageMaster, subPageIndex: number) => (
                            <TableRow
                              key={subPage.subPageMasterId}
                              className={`${
                                subPageIndex % 2 === 0
                                  ? "bg-gray-100 dark:bg-[hsl(20_8%_10%)]"
                                  : "bg-gray-200 dark:bg-[hsl(20_8%_10%)]"
                              }`}
                            >
                              <TableCell className="pl-8 text-muted-foreground">
                                {subPage.subPageName}
                              </TableCell>
                              <TableCell className="text-center">
                                <Switch
                                  //checked={subPage.subPageAccess}
                                  onCheckedChange={(value) =>
                                    handleSwitchChange(
                                      subPage.subPageMasterId,
                                      value,
                                      "subPage"
                                    )
                                  }
                                  disabled={!page.pageAccess}
                                  // If the parent page is disabled, make sure the sub-page is false
                                  checked={
                                    !page.pageAccess
                                      ? false
                                      : subPage.subPageAccess
                                  }
                                />
                              </TableCell>
                            </TableRow>
                          )
                        )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </Table>
          </ScrollArea>

          {/* Footer Buttons */}
          <DialogFooter className="flex justify-end space-x-2 mt-6">
            <Button
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                onOpenChange(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateAccessDialog;
