import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Megaphone, MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import UpdateAnnouncementDialog from "./components/UpdateAnnouncementDialog";
import RemoveAnnouncementAlertDialog from "./components/RemoveAnnouncementAlertDialog";
import CreateAnnouncementDialog from "./components/CreateAnnouncementDialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAllAnnouncement,
  getAnnouncmentsCount,
} from "@/services/admin/announcement/announcement-service";
import { IAnnouncement } from "@/models/adminModels/IAnnouncement";
import { format } from "date-fns";
import { ScrollArea } from "@radix-ui/react-scroll-area";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const AnnoucementEditor = () => {
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollPositionRef = useRef(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);
  const [sortBy, setSortBy] = useState<string>("ExpiredDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<IAnnouncement | null>(null);

  const [isCreateAnnouncementDialogOpen, setIsCreateAnnouncementDialogOpen] =
    useState(false);
  const [isUpdateAnnouncementDialogOpen, setIsUpdateAnnouncementDialogOpen] =
    useState(false);
  const [isRemoveAnnouncementDialogOpen, setIsRemoveAnnouncementDialogOpen] =
    useState(false);

  const queryClient = useQueryClient();
  const { data, isLoading, refetch } = useQuery({
    queryKey: [
      "AnnouncementData",
      page,
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    ],
    queryFn: () =>
      getAllAnnouncement({
        page: page,
        pageSize: pageSize,
        sortBy: sortBy,
        sortOrder: sortOrder,
        searchTerm: searchTerm,
      }),
    staleTime: 5000,
  });

  const announcementCounts = useQuery({
    queryKey: ["AnnouncementCounts"],
    queryFn: getAnnouncmentsCount,
    refetchOnWindowFocus: false, // optional
  });

  const handleEdit = (announcement: IAnnouncement) => {
    if (listContainerRef.current) {
      scrollPositionRef.current = listContainerRef.current.scrollTop;
    }
    setSelectedAnnouncement(announcement);
    setIsUpdateAnnouncementDialogOpen(true);
    console.log(announcement, "Announcement");
  };

  const handleRemove = (announcement: IAnnouncement) => {
    if (listContainerRef.current) {
      scrollPositionRef.current = listContainerRef.current.scrollTop;
    }
    setSelectedAnnouncement(announcement);
    setIsRemoveAnnouncementDialogOpen(true);
  };

  useEffect(() => {
    if (!isUpdateAnnouncementDialogOpen) {
      document.body.style.pointerEvents = "auto";
    }
  }, [isUpdateAnnouncementDialogOpen]);

  const announcementItems = [
    {
      title: "Active Announcements",
      value: announcementCounts.data?.activeAnnouncementCount ?? 0,
    },
    {
      title: "Applicant",
      value: announcementCounts.data?.applicantAnnouncementCount ?? 0,
    },
    {
      title: "Client",
      value: announcementCounts.data?.clientAnnouncementCount ?? 0,
    },
    {
      title: "Website",
      value: announcementCounts.data?.websiteAnnouncementCount ?? 0,
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-7">
        <h2 className="text-xl font-semibold">Announcements</h2>
        <Button
          variant="default"
          onClick={() => setIsCreateAnnouncementDialogOpen(true)}
        >
          Create Announcement
        </Button>
      </div>
      <div className="flex items-center gap-2 mb-4">
        <div className="grid grid-cols-4 gap-6 w-[40vw] ">
          {announcementItems.map((item, idx) => (
            <Card
              key={idx}
              className="flex flex-col items-center justify-center p-4 hover:border-yellow-500 hover:border-[2px]"
            >
              <div className="text-center font-semibold leading-snug mb-4 text-lg sm:text-xs">
                {item.title}
              </div>
              <div className="text-center text-2xl font-bold">{item.value}</div>
            </Card>
          ))}
        </div>
      </div>

      <ScrollArea className="h-auto overflow-y-auto pr-1">
        <div ref={listContainerRef}>
          {isLoading
            ? "Loading.."
            : data?.items.map((data, index) => (
                <Card
                  key={index}
                  className="mb-3 hover:border-primary hover:border-yellow-500 hover:border-[2px]"
                >
                  <CardHeader>
                    <div className="flex justify-between">
                      <div className="flex items-center gap-3">
                        <Megaphone className="text-primary w-8 h-8" />
                        <div className="space-y-2">
                          <CardTitle className="flex text-muted-foreground gap-3">
                            {data.title}
                            {new Date().getTime() <
                            new Date(data.postDate).getTime() ? (
                              <span className="text-yellow-500">Pending</span>
                            ) : new Date().getTime() >
                              new Date(data.expiredDate).getTime() ? (
                              <span className="text-red-500">Expired</span>
                            ) : (
                              <span className="text-green-500">Active</span>
                            )}
                          </CardTitle>
                          <CardTitle className="text-muted-foreground italic">
                            <div className="text-xs">
                              Date Posted:{" "}
                              {format(
                                new Date(
                                  `${data.postDate.split("T")[0]}T${
                                    data.postTime
                                  }`
                                ),
                                "MMM dd yyyy, hh:mm a"
                              )}
                            </div>
                            <div className="text-xs">
                              Expiration Date:{" "}
                              {format(
                                new Date(
                                  `${data.expiredDate.split("T")[0]}T${
                                    data.expiredDateTime
                                  }`
                                ),
                                "MMM dd yyyy, hh:mm a"
                              )}
                            </div>
                          </CardTitle>
                        </div>
                      </div>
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
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleEdit(data)}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRemove(data)}>
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-muted-foreground text-base font-normal">
                      {data.content}
                    </CardDescription>
                  </CardContent>
                </Card>
              ))}
        </div>
      </ScrollArea>
      <div className="flex items-center justify-between mt-4 gap-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                className={
                  data?.hasPreviousPage
                    ? "cursor-pointer"
                    : "pointer-events-none opacity-50 cursor-not-allowed"
                }
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                aria-disabled={page === 1}
              />
            </PaginationItem>

            {[...Array(Math.min(data?.totalPages ?? 0))].map((_, idx) => {
              const pageNumber = idx + 1;
              return (
                <PaginationItem key={pageNumber}>
                  <PaginationLink
                    isActive={page === pageNumber}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            {Math.ceil(data?.totalPages ?? 0) > 3 && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}
            <PaginationItem>
              <PaginationNext
                className={
                  data?.hasNextPage
                    ? "cursor-pointer"
                    : "pointer-events-none opacity-50 cursor-not-allowed"
                }
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, data?.totalPages ?? 0))
                }
                aria-disabled={page === data?.totalPages}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      <CreateAnnouncementDialog
        isOpen={isCreateAnnouncementDialogOpen}
        onOpenChange={setIsCreateAnnouncementDialogOpen}
      />
      {selectedAnnouncement && (
        <UpdateAnnouncementDialog
          isOpen={isUpdateAnnouncementDialogOpen}
          onOpenChange={(open) => {
            setIsUpdateAnnouncementDialogOpen(open);
            if (!open) {
              setSelectedAnnouncement(null);
              if (listContainerRef.current) {
                listContainerRef.current.scrollTop = scrollPositionRef.current;
              }
            }
          }}
          announcement={selectedAnnouncement}
        />
      )}

      <RemoveAnnouncementAlertDialog
        isOpen={isRemoveAnnouncementDialogOpen}
        onOpenChange={(open) => {
          setIsRemoveAnnouncementDialogOpen(open);
          if (!open && listContainerRef.current) {
            // restore scroll after dialog closes
            listContainerRef.current.scrollTop = scrollPositionRef.current;
          }
        }}
        announcement={selectedAnnouncement}
      />
    </div>
  );
};

export default AnnoucementEditor;
