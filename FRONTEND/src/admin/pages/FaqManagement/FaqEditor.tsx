import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MoreHorizontal, Search } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import RemoveFaqAlertDialog from "./components/RemoveFaqAlertDialog";
import UpdateFaqDialog from "./components/UpdateFaqDialog";
import CreateFaqDialog from "./components/CreateFaqDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useRef, useEffect } from "react";
import { Faq, FaqCategory } from "@/models/adminModels/Ifaq";
import { useQuery } from "@tanstack/react-query";
import {
  getAllFaqCategroryData,
  getAllFaqsData,
  getSelectCategroryData,
} from "@/services/admin/faq/faq-service";
import RemoveCategAlertDialog from "./components/RemoveCategAlertDialog";
import UpdateCategDialog from "./components/UpdateCategDialog";
import DOMPurify from "dompurify";

const FaqEditor = () => {
  const [selectedFaqItem, setSelectedFaqItem] = useState<Faq | null>(null);
  const [selectedFaqCateg, setselectedFaqCateg] = useState<FaqCategory | null>(
    null
  );
  const [isCreateFaqDialogOpen, setIsCreateFaqDialogOpen] = useState(false);
  const [isUpdateFaqDialogOpen, setIsUpdateFaqDialogOpen] = useState(false);
  const [isUpdateCategDialogOpen, setIsUpdateCategDialogOpen] = useState(false);
  const [isRemoveFaqAlertDialogOpen, setIsRemoveFaqAlertDialogOpen] =
    useState(false);
  const [isRemoveCategAlertDialogOpen, setIsRemoveCategAlertDialogOpen] =
    useState(false);
  const [currentTargetUser, setCurrentTargetUser] = useState("Applicant");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const {
    data: categorySelectList = [],
    isLoading: isLoadingCatergoryList,
    refetch: refetchCategorylist,
  } = useQuery({
    queryKey: ["SelectCategoryData"],
    queryFn: () => getSelectCategroryData(),
    staleTime: 5000,
  });

  const {
    data: faqCategories = [],
    isLoading: isLoadingFaqCateg,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ["FaqCategoryData"],
    queryFn: () => getAllFaqCategroryData(searchTerm),
    staleTime: 5000,
  });

  const {
    data: faqs = [],
    isLoading: searchisLoading,
    refetch: refetchSearch,
  } = useQuery({
    queryKey: ["FaqsData"],
    queryFn: () => getAllFaqsData(searchTerm),
    staleTime: 5000,
  });

  console.log(faqs, "Data filtered");
  console.log(faqCategories, "faqCategories data");

  const viewportRef = useRef<HTMLDivElement | null>(null);

  const handleButtonClick = () => {
    if (searchTerm.trim()) {
      refetchSearch();
      refetchCategories();
      refetchCategorylist();
    } else {
      refetchCategories();
      refetchCategorylist();
    }
  };

  const handleEdit = (faq: Faq) => {
    setSelectedFaqItem(faq);
    setIsUpdateFaqDialogOpen(true);
  };

  const handleRemove = (faq: Faq) => {
    setSelectedFaqItem(faq);
    setIsRemoveFaqAlertDialogOpen(true);
  };

  const handleRemoveCateg = (faqcategory: FaqCategory) => {
    setselectedFaqCateg(faqcategory);
    setIsRemoveCategAlertDialogOpen(true);
  };

  const handleEditCateg = (faqcategory: FaqCategory) => {
    setselectedFaqCateg(faqcategory);
    setIsUpdateCategDialogOpen(true);
  };

  const showSearchResults = Boolean(searchTerm.trim());

  useEffect(() => {
    if (!isUpdateFaqDialogOpen || !isUpdateCategDialogOpen) {
      document.body.style.pointerEvents = "auto";
    }
  }, [isUpdateFaqDialogOpen, isUpdateCategDialogOpen]);

  const tabMap = {
    Applicant: "for-applicant",
    Client: "for-client",
  };

  useEffect(() => {
    if (isCreateFaqDialogOpen) {
      const toolbar = document.querySelector(".rsw-toolbar");
      const editor = document.querySelector(".rsw-editor");
      const content = document.querySelector(".rsw-ce");

      if (toolbar) {
        toolbar.classList.add(
          "sticky",
          "top-0",
          "z-100",
          "bg-white",
          "border-b",
          "border-border"
        );
      }

      if (editor) {
        editor.classList.add("flex", "flex-col", "h-full");
      }

      if (content) {
        content.classList.add("flex-1", "overflow-y-auto", "p-2", "h-full");
      }
    }
  }, [isCreateFaqDialogOpen]);

  useEffect(() => {
    if (searchTerm != "") {
      handleButtonClick();
      console.log(searchTerm, "Triggered the button");
    } else {
      console.log("searchTerm Empty");
      refetchSearch();
      refetchCategories();
    }
  }, [searchTerm]);

  return (
    <>
      <div className="flex justify-between items-start mb-4 p-1">
        <h2 className="text-xl font-semibold">Frequently Asked Questions</h2>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Filter Question..."
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-80"
          />
          <Button onClick={handleButtonClick}>
            Search <Search />
          </Button>
        </div>
        <div className="flex justify-end mb-5">
          <Button
            variant="default"
            onClick={() => setIsCreateFaqDialogOpen(true)}
          >
            Add FAQ
          </Button>
        </div>
      </div>

      <div className="flex justify-center w-full">
        <div className="w-[70%]">
          <Tabs defaultValue="for-applicant" className="w-full">
            <TabsList className="grid grid-cols-2">
              <TabsTrigger
                value="for-applicant"
                onClick={() => setCurrentTargetUser("Applicant")}
              >
                For Applicants
              </TabsTrigger>
              <TabsTrigger
                value="for-client"
                onClick={() => setCurrentTargetUser("Client")}
              >
                For Employers
              </TabsTrigger>
            </TabsList>

            {["Applicant", "Client"].map((userType) => (
              <TabsContent
                key={userType}
                value={tabMap[userType as "Applicant" | "Client"]}
              >
                <ScrollArea
                  className="h-[760px] px-4"
                  viewportRef={viewportRef}
                >
                  {faqCategories
                    .filter(
                      (category) =>
                        category.targetUser?.toLowerCase() ===
                        userType.toLowerCase()
                    )
                    .map((category) => (
                      <Card
                        key={category.categoryID}
                        className="mb-3 hover:border-primary"
                      >
                        <CardContent className="mt-3">
                          <div className="flex justify-between">
                            <CardDescription>General</CardDescription>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Open Menu</span>
                                  <MoreHorizontal className="h-5 w-5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                className="w-[150px]"
                                align="end"
                                side="bottom"
                              >
                                <DropdownMenuItem
                                  onClick={() => handleEditCateg(category)}
                                >
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleRemoveCateg(category)}
                                >
                                  Remove
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          <Accordion
                            type="single"
                            collapsible
                            className="w-full"
                          >
                            <AccordionItem
                              value={`item-${category.categoryID}`}
                            >
                              <AccordionTrigger className="text-muted-foreground">
                                <CardDescription className="text-foreground text-base font-medium">
                                  {category.categoryName}
                                </CardDescription>
                              </AccordionTrigger>
                              <AccordionContent>
                                {faqs
                                  .filter(
                                    (faq) =>
                                      faq.targetUser?.toLowerCase() ===
                                        userType.toLowerCase() &&
                                      faq.categoryID === category.categoryID &&
                                      (searchTerm.trim() === "" ||
                                        faq.question.toLowerCase())
                                    // .includes(searchTerm.toLowerCase())
                                  )
                                  .map((faq) => (
                                    <Card
                                      key={faq.id}
                                      className="mb-3 hover:border-primary"
                                    >
                                      <CardContent className="mt-3">
                                        <div className="flex justify-between">
                                          <CardDescription>
                                            Question
                                          </CardDescription>
                                          <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                              <Button
                                                variant="ghost"
                                                className="h-8 w-8 p-0"
                                              >
                                                <span className="sr-only">
                                                  Open Menu
                                                </span>
                                                <MoreHorizontal className="h-5 w-5" />
                                              </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent
                                              className="w-[150px]"
                                              align="end"
                                              side="bottom"
                                            >
                                              <DropdownMenuLabel>
                                                Actions
                                              </DropdownMenuLabel>
                                              <DropdownMenuSeparator />
                                              <DropdownMenuItem
                                                onClick={() => handleEdit(faq)}
                                              >
                                                Edit
                                              </DropdownMenuItem>
                                              <DropdownMenuItem
                                                onClick={() =>
                                                  handleRemove(faq)
                                                }
                                              >
                                                Remove
                                              </DropdownMenuItem>
                                            </DropdownMenuContent>
                                          </DropdownMenu>
                                        </div>

                                        <Accordion
                                          type="single"
                                          collapsible
                                          className="w-full"
                                        >
                                          <AccordionItem
                                            value={`faq-${faq.id}`}
                                          >
                                            <AccordionTrigger className="text-muted-foreground">
                                              <CardDescription className="text-foreground text-base font-medium">
                                                {faq.question}
                                              </CardDescription>
                                            </AccordionTrigger>
                                            <AccordionContent>
                                              {/* {faq.answer} */}
                                              <div
                                                className="pl-5 list-inside [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1"
                                                dangerouslySetInnerHTML={{
                                                  __html: DOMPurify.sanitize(
                                                    faq.answer
                                                  ),
                                                }}
                                              />
                                            </AccordionContent>
                                          </AccordionItem>
                                        </Accordion>
                                      </CardContent>
                                    </Card>
                                  ))}
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        </CardContent>
                      </Card>
                    ))}
                </ScrollArea>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>

      <CreateFaqDialog
        isOpen={isCreateFaqDialogOpen}
        onOpenChange={setIsCreateFaqDialogOpen}
        currentActiveFaqTab={currentTargetUser}
        data={categorySelectList}
      />

      {isUpdateFaqDialogOpen && selectedFaqItem && (
        <UpdateFaqDialog
          isOpen={isUpdateFaqDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setIsUpdateFaqDialogOpen(false);
              setTimeout(() => setSelectedFaqItem(null), 100);
            }
          }}
          faqItem={selectedFaqItem}
        />
      )}

      {isUpdateCategDialogOpen && selectedFaqCateg && (
        <UpdateCategDialog
          isOpen={isUpdateCategDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setIsUpdateCategDialogOpen(false);
              setTimeout(() => setselectedFaqCateg(null), 100);
            }
          }}
          faqCateg={selectedFaqCateg}
        />
      )}

      <RemoveFaqAlertDialog
        isOpen={isRemoveFaqAlertDialogOpen}
        onOpenChange={setIsRemoveFaqAlertDialogOpen}
        faqItem={selectedFaqItem}
      />
      <RemoveCategAlertDialog
        isOpen={isRemoveCategAlertDialogOpen}
        onOpenChange={setIsRemoveCategAlertDialogOpen}
        categItem={selectedFaqCateg}
      />
    </>
  );
};

export default FaqEditor;
