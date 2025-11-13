import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery } from "@tanstack/react-query";

import { toast } from "sonner";
import "react-toastify/dist/ReactToastify.css";
import { _subAccountService } from "@/services/client/SubAccount/SubAccountService";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AxiosError } from "axios";
import {
  IUpdatedPageAccessRequest,
  IUpdateSubAccountAccessRequest,
} from "@/models/clientModels/SubAccount/IUpdateSubAccountAccessRequest";
import { _pageService, IPageWithSubPages } from "@/services/PageService";
import ConfirmAccessUpdateDialog from "./ConfirmAccessUpdateDialog";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";

const clientPortalPages = [
  { mainPage: "Dashboard", hasAccess: false, subpages: [] },
  { mainPage: "Messages", hasAccess: false, subpages: [] },
  { mainPage: "Exciting News", hasAccess: false, subpages: [] },
  { mainPage: "Reviews", hasAccess: false, subpages: [] },
  {
    mainPage: "Job Posting",
    hasAccess: false,
    subpages: [
      { subPageName: "Create Job Posting", hasAccess: false },
      { subPageName: "Posted Jobs", hasAccess: false },
      { subPageName: "Applied Applicants", hasAccess: false },
    ],
  },
  {
    mainPage: "Talent Scouting",
    hasAccess: false,
    subpages: [
      { subPageName: "Scout Bilinguals", hasAccess: false },
      { subPageName: "Scouted Talent History", hasAccess: false },
    ],
  },
  { mainPage: "Banner Ads", hasAccess: false, subpages: [] },
  { mainPage: "Video Ads", hasAccess: false, subpages: [] },
  {
    mainPage: "Advertising Credits",
    hasAccess: false,
    subpages: [
      { subPageName: "Choose Your Plan", hasAccess: false },
      { subPageName: "Credits & Plan", hasAccess: false },
      { subPageName: "Credit Transaction History", hasAccess: false },
      { subPageName: "Limited Time Offer!", hasAccess: false },
      // { subPageName: "Buy Credits", hasAccess: false },
    ],
  },
  { mainPage: "Premium Membership", hasAccess: false, subpages: [] },
  {
    mainPage: "Account Master",
    hasAccess: false,
    subpages: [
      { subPageName: "Company Profile", hasAccess: false },
      { subPageName: "Account Verification", hasAccess: false },
      // { subPageName: "Sub-Account", hasAccess: false },
    ],
  },
];

const UpdateAccessFormSchema = z.object({
  pageAccess: z.array(
    z.object({
      pageIdToAssign: z.number(),
    })
  ),
});

type UpdateAccessFormType = z.infer<typeof UpdateAccessFormSchema>;

type Props = {
  open: boolean;
  onOpenChange: (val: boolean) => void;
  subAccountInfoToUpdate: number | null;
};

const UpdateSubAccountAccess = ({
  open,
  onOpenChange,

  subAccountInfoToUpdate,
}: Props) => {
  // Pages under client portal
  const [clientPages, setClientPages] = useState<IPageWithSubPages[]>([]);

  const [pageAccess, setPageAcess] = useState<IUpdatedPageAccessRequest[]>([]);

  const [isMainPageSwitchOnOff, setMainPageSwitchOnOff] = useState<[]>([]);

  // Fetch all client pages with subpages
  const {
    data: clientPageWithSubPages,
    isLoading: isAllPagesLoading,
    error: pagesError,
  } = useQuery({
    queryFn: _pageService.getAllClientPagesWithSubPages,
    queryKey: ["clientPages"],
    refetchOnWindowFocus: false,
  });
  console.log(clientPageWithSubPages);
  // Fetch the authorized pages that the client can access and can assign to the sub account
  const {
    data: authorizedPages,
    isLoading: isAuthorizedPagesLoading,
    error: authorizedPagesError,
  } = useQuery({
    queryFn: _pageService.getAuthorizedPagesForClientPortal,
    queryKey: ["authorizedPages"],
    refetchOnWindowFocus: false,
  });

  // filter the pages to be displayed to show only those authorized ones
  useEffect(() => {
    if (clientPageWithSubPages && authorizedPages) {
      setClientPages((prev) => {
        let filteredPages = clientPageWithSubPages;

        // filteredPages = filteredPages.filter((fp) =>
        //   authorizedPages.some((ap) => ap.pageIndex == fp.mainPageIndex)
        // );

        // filteredPages = filteredPages.map((fp) => {
        //   return {
        //     ...fp,
        //     subPages: fp.subPages.filter((sub) =>
        //       authorizedPages.some((ap) => ap.pageIndex == sub.subPageIndex)
        //     ),
        //   };
        // });

        return filteredPages;
      });
    }
  }, [clientPageWithSubPages, authorizedPages]);

  const form = useForm<UpdateAccessFormType>({
    resolver: zodResolver(UpdateAccessFormSchema),
    defaultValues: {
      pageAccess: [],
    },
  });

  const { control } = form;

  // const {fields: pageAccessListFields, append: addAccess, remove: removeAccess } = useFieldArray({
  //   control, name:
  // })

  // Fetch the sub account's current page access
  const {
    data: subAccountAccessInformation,
    isLoading: isSubAccInformationLoading,
    error: subAccountAccessInformationError,
  } = useQuery({
    queryFn: () =>
      _subAccountService.getSubAccountAuthorizedPages(subAccountInfoToUpdate),
    queryKey: ["subAccountAccessInfo", subAccountInfoToUpdate],
    enabled: subAccountInfoToUpdate != null,
    refetchOnWindowFocus: false,
  });

  // Tracks the page access state of the sub account
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState(false);

  // Once the subAccount Access information is fetched, call the setPageAccess setter state
  useEffect(() => {
    if (
      subAccountAccessInformation &&
      clientPageWithSubPages &&
      authorizedPages
    ) {
      let accessInfo = subAccountAccessInformation.pageAccessInformation;

      let accessList: IUpdatedPageAccessRequest[] = [];

      accessInfo.forEach((ac) => {
        if (
          !accessList.some((u) => u.pageModuleName == ac.mainPage.pageModule)
        ) {
          accessList.push({
            pageModuleName: ac.mainPage.pageModule,
            pageAccess: ac.mainPage.pageAccess,
          });
        }

        if (ac.subPage) {
          accessList.push({
            pageModuleName: ac.subPage.pageModule,
            pageAccess: ac.subPage.pageAccess,
          });
        }
      });

      setPageAcess(accessList);

      // setClientPages((prev) => {
      //   let access = prev;

      //   access = access.map((ac) => {
      //     // check if main account is authorized in the current page
      //     let isAuthorized = ac.if(ac.m);
      //   });
      // });
      // console.log(subAccountAccessInformation);
      // const currentPageAccess =
      //   subAccountAccessInformation.pageAccessInformation.map((page) => {
      //     const access: IUpdatedPageAccessRequest = {
      //       pageIdToAssign: page.pageId,
      //     };
      //     return access;
      //   });

      // form.reset({
      //   pageAccess: currentPageAccess,
      // });
    }
  }, [subAccountAccessInformation]);

  const handleUpdateAccess = () => {
    // console.log(formdata);
    console.log("Assigned Access: ", pageAccess);
    // Open the confirmation modal
    setIsConfirmationDialogOpen(true);
  };

  const handleConfirmedUpdateAccess = () => {
    if (subAccountInfoToUpdate) {
      const updatedAccess: IUpdateSubAccountAccessRequest = {
        subAccountId: subAccountInfoToUpdate,
        // updatedAccessList: form.getValues("pageAccess").map((updatedAccess) => {
        //   return { pageIdToAssign: updatedAccess.pageIdToAssign };
        // }),
        updatedAccessList: pageAccess,
      };

      updateAccessMutation.mutate(updatedAccess);
    }
  };

  const updateAccessMutation = useMutation({
    mutationFn: _subAccountService.updateSubAccountAccess,
    onSuccess: (response) => {
      setIsConfirmationDialogOpen(false);
      toast.success(response.message);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleUpdateAccessList = (
    pageModuleName: string,
    isChecked: boolean
  ) => {
    if (!isChecked) {
      setPageAcess((prev) =>
        prev.filter((p) => p.pageModuleName != pageModuleName)
      );
    } else {
      setPageAcess((prev) => [
        ...prev,
        { pageModuleName: pageModuleName, pageAccess: isChecked },
      ]);
    }
  };
  useEffect(() => {
    console.log(pageAccess);
  }, [pageAccess]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Update Sub Account Access</DialogTitle>
        </DialogHeader>
        {/* {isLoading ? (
          <div>Loading...</div>
        ) : ( */}

        <div
          // onSubmit={form.handleSubmit(handleUpdateAccess)}
          className="flex flex-col gap-y-3"
        >
          <div className="flex flex-col gap-y-5">
            <div className="flex justify-between items-start">
              <div>
                {/* <h3 className="font-semibold">
                    Name:{" "}
                    {subAccountAccessInformation?.firstName +
                      " " +
                      subAccountAccessInformation?.lastName}
                  </h3> */}
                <h3 className="font-semibold text-muted-foreground">
                  Username:{" "}
                  <span className="italic text-sky-600">
                    {subAccountAccessInformation?.userName}
                  </span>
                </h3>
                <h3 className="font-semibold text-muted-foreground">
                  Role: {subAccountAccessInformation?.role}
                </h3>
              </div>
              {/* <h3 className="font-semibold">
                  Role: {subAccountAccessInformation?.role}
                </h3> */}
            </div>

            <div className="flex flex-col gap-y-1">
              <h3 className="text-xl font-bold">Pages</h3>
              <ScrollArea
                className="h-[calc(100vh-350px)] py-3"
                viewportRef={null}
              >
                <div className="flex flex-col  pr-4">
                  {isAllPagesLoading && (
                    <div>
                      <Spinner show={isAllPagesLoading} />
                    </div>
                  )}

                  {clientPageWithSubPages != undefined &&
                    authorizedPages != undefined &&
                    clientPages.map((cpage) => (
                      <div className="flex flex-col  border-2 border-gray-500">
                        <div className="bg-yellow-100 flex justify-between p-2 ">
                          <p className="uppercase font-semibold">
                            {cpage.mainPageName}
                          </p>
                          <Switch
                            checked={pageAccess.some((pa) => {
                              if (pa.pageModuleName == cpage.mainPageIndex)
                                return pa.pageAccess;
                            })}
                            onCheckedChange={
                              (val) => {
                                handleUpdateAccessList(
                                  cpage.mainPageIndex,
                                  val
                                );

                                const subPage = clientPageWithSubPages.find(
                                  (mp) =>
                                    mp.mainPageIndex == cpage.mainPageIndex
                                );
                                subPage?.subPages.map((sub) => {
                                  handleUpdateAccessList(sub.subPageIndex, val);
                                });
                              }
                              // setPageAccess((prev) =>
                              //   prev.map((p) =>
                              //     p.mainPage == cpage.mainPage
                              //       ? {
                              //           ...p,
                              //           hasAccess: val,
                              //           subpages: p.subpages.map((psub) => {
                              //             return { ...psub, hasAccess: val };
                              //           }),
                              //         }
                              //       : p
                              //   )
                              // )
                            }
                          />
                        </div>

                        {pageAccess.length != 0 &&
                          cpage.subPages.map((sub) => (
                            <div className="grid grid-cols-[1fr_2fr_2fr] p-2 border">
                              <p></p>
                              <div className="flex justify-start">
                                <p className="font-semibold">
                                  {sub.subPageName}
                                </p>
                              </div>
                              <div className="flex justify-end">
                                <Switch
                                  disabled={
                                    !pageAccess.some(
                                      (subPage) =>
                                        subPage.pageModuleName ===
                                        sub.subPageIndex
                                    ) &&
                                    !pageAccess.some(
                                      (mainPage) =>
                                        mainPage.pageModuleName ===
                                        cpage.mainPageIndex
                                    )
                                  }
                                  checked={pageAccess.some((pa) => {
                                    if (pa.pageModuleName == sub.subPageIndex)
                                      return pa.pageAccess;
                                  })}
                                  onCheckedChange={
                                    (val) => {
                                      handleUpdateAccessList(
                                        sub.subPageIndex,
                                        val
                                      );
                                    }
                                    // setPageAccess((prev) =>
                                    //   prev.map((p) =>
                                    //     p.mainPage == cpage.mainPage
                                    //       ? {
                                    //           ...p,
                                    //           subpages: p.subpages.map((s) =>
                                    //             s.subPageName == sub.subPageName
                                    //               ? { ...s, hasAccess: val }
                                    //               : s
                                    //           ),
                                    //         }
                                    //       : p
                                    //   )
                                    // )
                                  }
                                />
                              </div>
                            </div>
                          ))}
                      </div>
                    ))}
                </div>
              </ScrollArea>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              onClick={() => handleUpdateAccess()}
              disabled={pageAccess.length == 0}
              // disabled={!form.getFieldState("pageAccess").isDirty}
            >
              Save
            </Button>
          </DialogFooter>
        </div>

        <ConfirmAccessUpdateDialog
          isOpen={isConfirmationDialogOpen}
          onOpenChange={setIsConfirmationDialogOpen}
          onConfirm={handleConfirmedUpdateAccess}
          isPending={updateAccessMutation.isPending}
        />
        {/* )} */}
      </DialogContent>
    </Dialog>
  );
};

export default UpdateSubAccountAccess;
