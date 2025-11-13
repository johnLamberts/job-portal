import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import {
  ArrowUpDown,
  Eye,
  EyeClosed,
  EyeOff,
  Pencil,
  PlusIcon,
  Search,
  Trash,
} from "lucide-react";
import { useEffect, useState } from "react";
import { QueryParams } from "@/models/adminModels/queryparams";
import CreateBlogDialog from "./components/CreateBlogDialog";
import { IBlog } from "@/models/adminModels/IBlog";
import {
  getBlogList,
  hideArticle,
  updateArticleFeatured,
} from "@/services/admin/Blog/blog-service";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import RemoveArticleAlertDialog from "./components/RemoveArticleDialog";
import { toast } from "sonner";
import UpdateBlogDialog from "./components/UpdateBlogDialog";
import PreviewArticleDialog from "./components/PreviewArticleDialog";
import { Label } from "@/components/ui/label";

const Blog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string>("createdDate");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [trigger, setTrigger] = useState<boolean>(false);
  const [triggerQuery, setTriggerQuery] = useState<boolean>(false);
  const [isOnLoad, setOnLoad] = useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [isupdateDialogOpen, setisUpdateDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setisPreviewDialogOpen] = useState(false);
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(
    null
  );
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
    blog: {
      id: 0,
      title: "",
      location: "",
      category: "",
      tags: "",
      minutesRead: "",
      authorName: "",
      authorDetails: "",
      isFeatured: false,
      isListed: false,
      isDeleted: "",
      createdDate: "",
      updatedDate: "",
    },
  });

  const {
    data: BlogList,
    isLoading: isLoadingRecords,
    refetch,
  } = useQuery({
    queryKey: ["BlogList", queryParams],
    queryFn: () => getBlogList(queryParams),
    staleTime: 5000,
    enabled: searchTerm === "",
  });

  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page,
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));

    setTrigger(true);
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  useEffect(() => {
    setOnLoad(true);
  }, []);

  const handleButtonClick = () => {
    if (searchTerm.trim()) {
      setPage(1);
      setTriggerQuery(true);
      refetch();
    } else {
      setTriggerQuery(false);
    }
  };

  const queryClient = useQueryClient();
  const mutationFeatured = useMutation({
    mutationFn: updateArticleFeatured,
    onMutate: async (articleId: number) => {
      toast.loading("Featuring article...", { id: "update-article" });
      await queryClient.cancelQueries({ queryKey: ["BlogList"] });

      const previousData = queryClient.getQueryData<IBlog[]>(["BlogList"]);
      if (previousData) {
        queryClient.setQueryData<IBlog[]>(["BlogList"], (old) =>
          old
            ? old.map((b) => ({
                ...b,
                isFeatured: b.id === articleId,
              }))
            : []
        );
      }
      return { previousData };
    },
    onSuccess: async () => {
      toast.dismiss("update-article");
      toast.success("Article successfully featured!");
      await queryClient.invalidateQueries({ queryKey: ["BlogList"] });
    },
    onError: (error, _variables, context) => {
      console.error("Error updating article:", error);
      toast.dismiss("update-article");
      toast.error("An error occurred while updating the article.");

      // Rollback on failure
      if (context?.previousData) {
        queryClient.setQueryData(["BlogList"], context.previousData);
      }
    },
  });

  const handleArticleFeatured = (articleId: number, isChecked: boolean) => {
    mutationFeatured.mutate(articleId);
  };

  const mutationUnlisted = useMutation({
    mutationFn: hideArticle,
    onMutate: async () => {
      toast.loading("Unlisting article...", { id: "update-article" });
      await queryClient.cancelQueries({ queryKey: ["BlogList"] });
    },
    onSuccess: async () => {
      toast.dismiss("update-article");
      toast.success("Article successfully unlisted!");
      await queryClient.invalidateQueries({ queryKey: ["BlogList"] });
    },
    onError: (error, _variables) => {
      console.error("Error updating article:", error);
      toast.dismiss("update-article");
      toast.error("An error occurred while updating the article.");
    },
  });

  const handleUnlistedArticle = (articleId: number) => {
    mutationUnlisted.mutate(articleId);
  };

  const columns: ColumnDef<IBlog, unknown>[] = [
    {
      accessorKey: "createdDate",
      header: () => (
        <Label
          className="w-[120px] font-semibold text-sm flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("createdDate");
            setSortOrder(newSortOrder);
          }}
        >
          Date Published
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const date = new Date(row.original.createdDate);
        return (
          <div className="w-[120px] text-center text-sm">
            {format(date, "MMM dd, yyyy")}
          </div>
        );
      },
    },
    {
      accessorKey: "title",
      header: () => (
        <Label className="w-[280px] text-center font-semibold text-sm">
          Blog Title
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[280px] text-center text-sm font-medium leading-snug whitespace-normal break-words">
          {row.original.title}
        </div>
      ),
    },
    {
      accessorKey: "location",
      header: () => (
        <Label className="w-[120px] text-center font-semibold text-sm">
          Blog Location
        </Label>
      ),
      cell: ({ row }) => {
        const loc = row.original.location;
        const location =
          loc === "jp"
            ? "Japan"
            : loc === "ph"
            ? "Philippines"
            : loc === "kr"
            ? "Korea"
            : "China";
        return <div className="w-[120px] text-center text-sm">{location}</div>;
      },
    },
    {
      accessorKey: "category",
      header: () => (
        <Label className="w-[130px] text-center font-semibold text-sm">
          Blog Category
        </Label>
      ),
      cell: ({ row }) => (
        <Label className="w-[130px] text-center text-sm">
          {row.original.category}
        </Label>
      ),
    },
    {
      accessorKey: "tags",
      header: () => (
        <Label className="w-[160px] text-center font-semibold text-sm">
          Tags
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[160px] text-center text-sm break-words whitespace-normal">
          {row.original.tags}
        </div>
      ),
    },
    {
      accessorKey: "authorName",
      header: () => (
        <Label className="w-[160px] text-center font-semibold text-sm">
          Story By : (Author)
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[160px] text-center text-sm font-medium">
          {row.original.authorName}
        </div>
      ),
    },
    {
      accessorKey: "minutesRead",
      header: () => (
        <Label className="w-[120px] text-center font-semibold text-sm">
          Minutes Read
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[120px] text-center text-sm">
          {row.original.minutesRead + " minutes"}
        </div>
      ),
    },
    {
      accessorKey: "updatedDate",
      header: () => (
        <Label
          className="w-[120px] font-semibold text-sm flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("createdDate");
            setSortOrder(newSortOrder);
          }}
        >
          Date Modified
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const date = new Date(row.original.updatedDate);
        return (
          <div className="w-[120px] text-center text-sm">
            {format(date, "MMM dd, yyyy") == "Jan 01, 1970"
              ? ""
              : format(date, "MMM dd, yyyy")}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => (
        <Label className="flex justify-center items-center w-full">
          Action
        </Label>
      ),

      cell: ({ row }) => {
        const blog = row.original;
        const blogId = row.original.id;

        return (
          <div className="text-nowrap flex justify-start space-x-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Switch
                    checked={blog.isFeatured}
                    onCheckedChange={(checked) => {
                      handleArticleFeatured(blogId, checked);
                    }}
                    disabled={blog.isFeatured == true ? true : false}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {blog.isFeatured
                      ? "Feature other article to unfeature this."
                      : "Pin for Featured"}
                  </p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      console.log(blogId, "BLog ID");
                      setSelectedArticleId(blogId);
                      setisPreviewDialogOpen(true);
                    }}
                  >
                    <Eye size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Article</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      console.log(blogId, "BLog ID");
                      setSelectedArticleId(blogId);
                      setisUpdateDialogOpen(true);
                    }}
                  >
                    <Pencil size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Update Article</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      handleUnlistedArticle(blogId);
                    }}
                  >
                    {blog.isListed ? (
                      <EyeOff size={20} />
                    ) : (
                      <EyeClosed size={20} />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{blog.isListed ? "Hide Article" : "Unhide Article"}</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setDialogOpen(true);
                      setSelectedArticleId(blogId);
                    }}
                  >
                    <Trash />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Delete Article</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
  ];

  return (
    <div className="w-auto">
      {/* Title & Subtitle */}
      <div className="my-3">
        <h2 className="text-xl font-semibold mb-0">Blog and Article</h2>
      </div>
      <div className="grid grid-cols-2 w-full">
        <div className="relative flex gap-2">
          <Search className="absolute left-3 top-5 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Search Keyword..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              handleButtonClick();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleButtonClick();
            }}
            className="w-[300px] rounded text-primary pl-9"
          />
        </div>
        <div className="justify-end items-end text-end flex mb-2 mr-2 ">
          <Button
            onClick={() => {
              setIsOpen(true);
            }}
          >
            <PlusIcon /> Write Blog
          </Button>
        </div>
      </div>
      <div className="admin-table-wrapper">
        <div className="admin-table">
          <DataTableAdmin
            data={BlogList?.items || []}
            columns={columns}
            isLoading={isLoadingRecords}
            pagination={{
              pageSize: BlogList?.pageSize || 10,
              pageIndex: (BlogList?.pageNumber ?? 1) - 1,
              pageCount: BlogList?.totalPages || 1,
              hasNextPage: BlogList?.hasNextPage || false,
              hasPreviousPage: BlogList?.hasPreviousPage || false,
            }}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setPage(1);
            }}
            onPageIndexChange={(newPageIndex) => {
              setPage(newPageIndex + 1);
            }}
            sorting={undefined}
            pageCount={BlogList?.totalPages ?? 1}
            tableHeight={"h-[calc(125vh-400px)]"}
            onSortingChange={function (sorting: any): void {
              throw new Error("Function not implemented.");
            }}
          />
        </div>
      </div>

      <CreateBlogDialog open={isOpen} isOpen={setIsOpen} />

      <RemoveArticleAlertDialog
        isOpen={isDialogOpen}
        onOpenChange={setDialogOpen}
        articleId={selectedArticleId}
      />

      <UpdateBlogDialog
        open={isupdateDialogOpen}
        isOpen={setisUpdateDialogOpen}
        blogId={selectedArticleId}
      />
      <PreviewArticleDialog
        isOpen={isPreviewDialogOpen}
        onClose={setisPreviewDialogOpen}
        articleId={selectedArticleId}
      />
    </div>
  );
};

export default Blog;
