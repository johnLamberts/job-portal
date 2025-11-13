import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";

import { useEffect, useState } from "react";

import { Switch } from "@/components/ui/switch";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import React from "react";
import { IPageAuthorization } from "@/models/adminModels/pageauthorization";
import {
  IPageMaster,
  IRequestPageMasterAuthorizationAdminDto,
  ISubPageMaster,
} from "@/models/adminModels/pagemaster";
import {
  createUpdateFreeTrial,
  getAllPagesWithAccessByClientId,
  getFreeTrialCustomizedPackage,
  updateCreateClientAccess,
} from "@/services/admin/CreditAuthorization/creditauthorization-service";
import { toast } from "sonner";
import { IFreeTrial } from "@/models/adminModels/ICustomizedPackage";
import ConfirmationDialog from "@/admin/shared/ConfirmationDialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface UpdateAuthorizationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  isVerified?: boolean;
  dataFreeTrial?: IFreeTrial;
  companyName?: string;
}

const AccessSchema = z.object({
  canReadWrite: z.boolean().optional(),
});

const UpdateAuthorizationDialog = ({
  isOpen,
  onOpenChange,
  userId,
  isVerified,
  companyName = "",
}: UpdateAuthorizationDialogProps) => {
  const [pageAuthorizations, setPageAuthorizations] = useState<
    IPageAuthorization[]
  >([]);
  const [localData, setLocalData] = useState<IPageMaster[]>([]);
  const [originalLocalData, setOriginalLocalData] = useState<IPageMaster[]>([]); // ⭐ keep original
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState<boolean>(false);
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);

  const [formData, setFormData] = useState<IFreeTrial>({
    jobAdCredits: 0,
    videoAdCredits: 0,
    bannerAdCredits: 0,
    scoutEmailCredits: 0,
    packageValidityInMonths: 1,
  });

  const [originalFormData, setOriginalFormData] = useState<IFreeTrial | null>(
    null
  ); // ⭐ keep original

  type AccessFormValues = z.infer<typeof AccessSchema>;
  const form = useForm<AccessFormValues>({
    resolver: zodResolver(AccessSchema),
    defaultValues: {
      canReadWrite: undefined,
    },
  });
  const { data, isLoading, refetch, error } = useQuery<IPageMaster[]>({
    queryKey: ["pageAccess", userId],
    queryFn: () => getAllPagesWithAccessByClientId(userId),
    staleTime: 5000,
    enabled: !!userId,
  });
  console.log(data, "data from backend");
  useEffect(() => {
    if (data) {
      const normalized = data.map((page) => {
        const isAdvertising = page.pageName === "Advertising Credits";

        return {
          ...page,
          pageAccess: isVerified
            ? page.pageAccess
            : isAdvertising
            ? false
            : true,
          responseSubPageMasterDtos: page.responseSubPageMasterDtos.map(
            (subPage) => ({
              ...subPage,
              subPageAccess: isVerified
                ? subPage.subPageAccess
                : isAdvertising
                ? false
                : true,
            })
          ),
        };
      });

      setLocalData(normalized);
    }
  }, [data, isVerified]);

  const resetForm = async () => {
    setFormData({
      jobAdCredits: 0,
      videoAdCredits: 0,
      bannerAdCredits: 0,
      scoutEmailCredits: 0,
      packageValidityInMonths: 1,
    });
    await refetch();
  };

  useEffect(
    () => {
      if (!isOpen) {
        refetch();

        if (data) {
          setLocalData(data); // Store the fetched data in local state
          setOriginalLocalData(data); // ⭐ reset original when dialog closes
        }
      }
    },
    [isOpen],
    [data]
  );

  const handleSwitchChange = (
    id: number,
    value: boolean,
    type: "module" | "subPage"
  ) => {
    if (type === "module") {
      const updatedPages = localData.map((page) => {
        if (page.pageMasterId === id) {
          return {
            ...page,
            pageAccess: value,
            responseSubPageMasterDtos: page.responseSubPageMasterDtos.map(
              (subPage) => ({
                ...subPage,
                subPageAccess: value,
              })
            ),
          };
        }
        return page;
      });
      setLocalData(updatedPages);
    } else {
      const updatedPages = localData.map((page) => ({
        ...page,
        responseSubPageMasterDtos: page.responseSubPageMasterDtos.map(
          (subPage) =>
            subPage.subPageMasterId === id
              ? { ...subPage, subPageAccess: value }
              : subPage
        ),
      }));
      setLocalData(updatedPages);
    }
  };

  // ⭐ Compare helpers
  const hasChangesDeep = (obj1: any, obj2: any) =>
    JSON.stringify(obj1) !== JSON.stringify(obj2);

  const handleSubmit = (e: any, data: AccessFormValues) => {
    e.preventDefault();
    console.log("Form data", data);

    if (!hasChangesDeep(localData, originalLocalData)) {
      toast.info("No changes detected.");
      return;
    }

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

    // Trigger the mutation to update or insert the access data
    mutation.mutate({
      updatedAccess, // The transformed updated access data
      userId: userId,
    });
  };
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    key: keyof IFreeTrial
  ) => {
    const value = e.target.value;
    setFormData((prevData) => ({
      ...prevData,
      [key]: value,
    }));
  };
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({
      updatedAccess,
      userId,
    }: {
      updatedAccess: IRequestPageMasterAuthorizationAdminDto[];
      userId: string;
    }) => updateCreateClientAccess(updatedAccess, userId), // Pass both updatedAccess and userId
    onMutate: () => {
      toast.loading("Updating Access...", {
        id: "update-access",
      });
    },
    onSuccess: async (success: any) => {
      toast.dismiss("update-access");
      if (Array.isArray(success?.messages) && success.messages.length > 0) {
        success.messages.forEach((message) => {
          toast.warning(message);
        });
      }
      toast.success(success?.message);

      await queryClient.invalidateQueries({
        queryKey: ["pageAccess"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["clientData"],
      });
      const freshData = await queryClient.fetchQuery({
        queryKey: ["pageAccess", userId],
      });
      setLocalData(freshData); // Sync UI with fresh data
      setOriginalLocalData(freshData); // ⭐ sync original with fresh data
      setTimeout(() => onOpenChange(false), 100);
    },
    onError: (error: any) => {
      // console.error("Failed to Update Access.:", error);
      toast.error(error?.response?.data?.message || "Failed to update access.");
      toast.dismiss("update-access");
    },
  });

  const freeTrialMutation = useMutation({
    onMutate: () => {
      toast.loading("Activating Free Trial...", {
        id: "free-trial",
      });
    },
    mutationFn: ({
      userId,
      formData,
    }: {
      userId: string;
      formData: IFreeTrial;
    }) => createUpdateFreeTrial(userId, formData),

    onSuccess: (success: any) => {
      toast.dismiss("free-trial");
      toast.success(success?.message);
      setOriginalFormData(formData);
    },

    onError: (error: any) => {
      toast.dismiss("free-trial");
      toast.error(error?.response?.data?.message);
      onOpenChange(true);
    },
  });

  const { data: freeTrialData, isLoading: isLoadingFreeTrial } =
    useQuery<IFreeTrial>({
      queryKey: ["freeTrial", userId],
      queryFn: () => getFreeTrialCustomizedPackage(userId),
      staleTime: 5000,
      enabled: !!userId,
    });

  useEffect(() => {
    if (freeTrialData) {
      const incoming = {
        jobAdCredits: freeTrialData?.data?.jobAdCredits ?? 0,
        videoAdCredits: freeTrialData?.data?.videoAdCredits ?? 0,
        bannerAdCredits: freeTrialData?.data?.bannerAdCredits ?? 0,
        scoutEmailCredits: freeTrialData?.data?.scoutEmailCredits ?? 0,
        packageValidityInMonths: 1,
      };
      setFormData(incoming);
      setOriginalFormData(incoming); // ⭐ keep original for comparison
    }
  }, [freeTrialData]);

  const handleSubmitFreeTrial = async () => {
    const isConfirmed = await confirmSubmission();
    if (isConfirmed) {
      freeTrialMutation.mutate({ userId, formData });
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
  useEffect(() => {
    const defaultPageAccessForClient = [
      "Dashboard",
      "Messages",
      "Reviews",
      "Announcement",
    ];
  });

  console.log(
    localData,
    originalLocalData,
    "Data access authorization -----------------------------------------------"
  );
  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent
          className=" max-w-[40vw] h-[80%] p-6 rounded bg-background shadow-sm shadow-accent border border-accent overflow-auto"
          onInteractOutside={(e) => {
            e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            e.preventDefault();
          }}
        >
          <h3 className="scroll-m-20 text-2xl font-semibold tracking-tight">
            {companyName}
          </h3>
          <DialogTitle>Free Trial Access</DialogTitle>
          {isVerified ? (
            <div className="space-y-4">
              {/* <h2 className="text-lg font-semibold text-primary">
                Found Free Trial
              </h2> */}

              <div className="rounded border border-accent shadow-sm">
                <Table className=" text-sm">
                  <TableHeader className="bg-primary dark:bg-[hsl(20_8%_12%)]">
                    <TableRow>
                      <TableHead className="text-white w-[6vw] text-center font-semibold text-nowrap px-4 py-2">
                        Job Ad <br />
                        Credits
                      </TableHead>
                      <TableHead className="text-white w-[6vw] text-center font-semibold text-nowrap px-4 py-2">
                        Banner Ad <br />
                        Credits
                      </TableHead>
                      <TableHead className="text-white w-[6vw] text-center font-semibold text-nowrap px-4 py-2">
                        Video Ad <br />
                        Credits
                      </TableHead>
                      <TableHead className="text-white w-[6vw] text-center font-semibold text-nowrap px-4 py-2">
                        Scout Email <br />
                        Credits
                      </TableHead>
                      <TableHead className="text-white w-[6vw] text-center font-semibold text-nowrap px-4 py-2">
                        Package <br />
                        Validity
                      </TableHead>
                      <TableHead className="text-white w-[6vw] text-center font-semibold text-nowrap px-4 py-2">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    <TableRow>
                      <TableCell className="px-4 py-2">
                        <Input
                          disabled={freeTrialData?.data?.isActivated}
                          min={0}
                          type="number"
                          value={formData.jobAdCredits}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            handleInputChange(
                              {
                                ...e,
                                target: {
                                  ...e.target,
                                  value: Math.max(0, value),
                                },
                              },
                              "jobAdCredits"
                            );
                          }}
                        />
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        <Input
                          disabled={freeTrialData?.data?.isActivated}
                          min={0}
                          type="number"
                          value={formData.bannerAdCredits}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            handleInputChange(
                              {
                                ...e,
                                target: {
                                  ...e.target,
                                  value: Math.max(0, value),
                                },
                              },
                              "bannerAdCredits"
                            );
                          }}
                        />
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        <Input
                          disabled={freeTrialData?.data?.isActivated}
                          min={0}
                          type="number"
                          value={formData.videoAdCredits}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            handleInputChange(
                              {
                                ...e,
                                target: {
                                  ...e.target,
                                  value: Math.max(0, value),
                                },
                              },
                              "videoAdCredits"
                            );
                          }}
                        />
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        <Input
                          disabled={freeTrialData?.data?.isActivated}
                          min={0}
                          type="number"
                          value={formData.scoutEmailCredits}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            handleInputChange(
                              {
                                ...e,
                                target: {
                                  ...e.target,
                                  value: Math.max(0, value),
                                },
                              },
                              "scoutEmailCredits"
                            );
                          }}
                        />
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        <div className="flex rounded-lg shadow-sm shadow-black/5">
                          <Input
                            type="number"
                            className="-me-px z-10 rounded-e-none shadow-none"
                            value={formData.packageValidityInMonths}
                            disabled={true}
                            onChange={(e) =>
                              handleInputChange(e, "packageValidityInMonths")
                            }
                          />
                          <span className="inline-flex items-center rounded-e-lg border border-input bg-background px-1 text-sm text-muted-foreground">
                            Month(s)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-2 text-center">
                        <Button
                          size="sm"
                          disabled={freeTrialData?.data?.isActivated}
                          onClick={handleSubmitFreeTrial}
                        >
                          Activate
                        </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          ) : (
            <div className="text-destructive text-sm">
              Client is not verified for Free Trial.
            </div>
          )}
          <DialogTitle>Update Module Access</DialogTitle>
          <ScrollArea className="h-auto" viewportRef={null}>
            <form onSubmit={handleSubmit} className="mt-1 text-foreground">
              <Table>
                <TableHeader>
                  <TableRow className="text-white bg-primary dark:bg-[hsl(20_8%_12%)]">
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
                  ) : isVerified ? (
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
                              checked={!!page.pageAccess}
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
                                    checked={subPage.subPageAccess}
                                    onCheckedChange={(value) =>
                                      handleSwitchChange(
                                        subPage.subPageMasterId,
                                        value,
                                        "subPage"
                                      )
                                    }
                                    disabled={!page.pageAccess}
                                  />
                                </TableCell>
                              </TableRow>
                            )
                          )}
                      </React.Fragment>
                    ))
                  ) : (
                    localData.map((page: IPageMaster, pageIndex: number) => (
                      <React.Fragment key={page.pageMasterId}>
                        {/* Module Row */}
                        <TableRow
                          className={`${
                            pageIndex % 2 === 0 ? "bg-gray-50" : ""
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
                                    ? "bg-gray-100"
                                    : "bg-gray-200"
                                }`}
                              >
                                <TableCell className="pl-8 text-muted-foreground">
                                  {subPage.subPageName}
                                </TableCell>
                                <TableCell className="text-center">
                                  <Switch
                                    checked={subPage.subPageAccess}
                                    onCheckedChange={(value) =>
                                      handleSwitchChange(
                                        subPage.subPageMasterId,
                                        value,
                                        "subPage"
                                      )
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

              {/* Footer Buttons */}
              <DialogFooter className="flex justify-end space-x-2 mt-6">
                <Button
                  variant="outline"
                  onClick={async (e) => {
                    e.preventDefault();
                    resetForm().then(() => {
                      onOpenChange(false);
                    });
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {isConfirmationDialogOpen && (
        <ConfirmationDialog
          isOpen={isConfirmationDialogOpen}
          onOpenChange={setIsConfirmationDialogOpen}
          onConfirm={handleConfirm}
          description={`Are you sure you want to active this client's Free Trial?`}
          variantType="default"
        />
      )}
    </>
  );
};

export default UpdateAuthorizationDialog;
