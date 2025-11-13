import {
  blogPageRouteParams,
  SearchArticleType,
} from "@/models/adminModels/IBlog";
import { getAllBlogs } from "@/services/common/blogService";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { ArticleList } from "./Components/ArticleList";
import { ComponentProps, FC, ReactNode, useState } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Search, Tag } from "lucide-react";
import PaginatedLinks from "@/components/PaginatedLinks/PaginatedLinks";
import { getMonthNameFromNumber } from "@/helpers/dateFormatter";

const BlogSearchResult = () => {
  const { searchVal } = useParams<blogPageRouteParams>();
  const [page, setPage] = useState<number>(1);
  const [searchType, setSearchType] = useState<{
    type: SearchArticleType;
    val: string;
  }>({ type: "all", val: "" });

  const { data: articles, isSuccess } = useQuery({
    queryKey: ["articles", page, searchVal, "all"],
    queryFn: () => {
      let searchValue = searchVal;

      if (searchVal?.includes("\$")) {
        if (searchVal.match(/\$[\w]*=/)) {
          const match = searchVal.match(/\$[\w]*=/)![0];
          searchValue = searchVal.match(/(?<=(\$\w+=))[\w\s\d\,]+/)![0];
          if (match.includes("tag")) {
            setSearchType({ type: "tag", val: searchValue });
          }
          if (match.includes("author")) {
            setSearchType({ type: "author", val: searchValue });
          }
          if (match.includes("month")) {
            setSearchType({
              type: "month",
              val: searchVal.match(/(?<=(\$\w+=))[\w\s\d]+/)![0],
            });
          }
        }
      }
      return getAllBlogs({
        page,
        pageSize: 5,
        searchType: searchType.type,
        search: searchValue!,
      });
    },
  });

  const handlePageChange = (selectedPageNum: number) => {
    setPage(selectedPageNum);
  };

  const handleNextPage = () => {
    setPage(page + 1);
  };

  const handlePreviousPage = () => {
    setPage(page - 1);
  };

  return (
    <div className="p-4 flex flex-col gap-8">
      <div>
        {searchType.type === "tag" ? (
          <TagHeaderResult text={searchType.val} />
        ) : searchType.type === "month" ? (
          <MonthHeaderResult text={searchType.val} />
        ) : searchType.type === "author" ? (
          <AuthorHeaderResult text={searchType.val} />
        ) : (
          <DefaultHeader text={searchVal!} />
        )}
      </div>
      {isSuccess && articles.items.length > 0 ? (
        <div className="flex flex-col justify-between h-full">
          <ArticleList articleList={articles.items} />
          {articles.items.length > 5 && (
            <PaginatedLinks
              currentPageNumber={articles.pageNumber}
              totalNumberOfPages={articles.totalPages}
              onPageChange={handlePageChange}
              onGoToNextPage={handleNextPage}
              onGoToPrevious={handlePreviousPage}
              onGoToFirstPage={() => handlePageChange(1)}
              onGoToLastPage={() => handlePageChange(articles.totalPages)}
            />
          )}
        </div>
      ) : (
        <EmptySearchResult className="justify-start" />
      )}
    </div>
  );
};

const DefaultHeader = ({ text }: { text: string }) => {
  return (
    <p className="text-3xl text-primary font-bold">
      Search results for: {text}
    </p>
  );
};

const MonthHeaderResult = ({ text }: { text: string }) => {
  return (
    <div className="flex gap-2">
      <p className="text-3xl text-primary font-bold">
        Articles in {getMonthNameFromNumber(Number(text))}
      </p>
    </div>
  );
};
const AuthorHeaderResult = ({ text }: { text: string }) => {
  return (
    <div className="flex gap-2">
      <p className="text-3xl text-primary font-bold">Articles by {text}</p>
    </div>
  );
};

const TagHeaderResult = ({ text }: { text: string }) => {
  return (
    <div className="flex gap-2">
      <p className="text-3xl text-primary font-bold">Articles with tag</p>
      <div className="rounded-md full text-primary  hover:bg-green-200 transition-all duration-300 hover:cursor-pointer px-4 text-lg flex gap-2 items-center shadow-md">
        {" "}
        <Tag size={20} />
        {text}
      </div>
    </div>
  );
};

const EmptySearchResult: FC<ComponentProps<"div">> = ({ ...rest }) => {
  return (
    <Empty {...rest}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Search />
        </EmptyMedia>
        <EmptyTitle>No Results Found</EmptyTitle>
        <EmptyDescription>
          It looks like there are no articles found! Try a different search!
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
};

export default BlogSearchResult;
