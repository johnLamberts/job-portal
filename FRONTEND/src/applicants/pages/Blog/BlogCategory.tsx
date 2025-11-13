import { blogPageRouteParams } from "@/models/adminModels/IBlog";
import { getAllBlogs, getCategories } from "@/services/common/blogService";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { ArticleList } from "./Components/ArticleList";
import { ComponentProps, FC, useState } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Search } from "lucide-react";
import PaginatedLinks from "@/components/PaginatedLinks/PaginatedLinks";

const BlogCategory = () => {
  const { country, category } = useParams<blogPageRouteParams>();
  const [page, setPage] = useState<number>(1);

  const { data: articles, isSuccess } = useQuery({
    queryKey: ["articles", page, `${country}, ${category}`, "category"],
    queryFn: () =>
      getAllBlogs({
        page,
        pageSize: 5,
        searchType: "category",
        search: `${country}, ${category}`,
      }),
    staleTime: Infinity,
  });

  const handlePageChange = (selectedPageNum: number) => {
    setPage(selectedPageNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextPage = () => {
    setPage(page + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviousPage = () => {
    setPage(page - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="p-2 sm:p-4 flex flex-col gap-4 sm:gap-6 md:gap-8">
      <div>
        <p className="text-xl sm:text-2xl md:text-3xl text-primary font-bold break-words">{category}</p>
      </div>
      {isSuccess && articles.items.length > 0 ? (
        <div className="flex flex-col justify-between h-full gap-4">
          <ArticleList articleList={articles.items} />
          {articles.items.length > 5 && (
            <div className="flex justify-center px-2">
              <PaginatedLinks
                currentPageNumber={articles.pageNumber}
                totalNumberOfPages={articles.totalPages}
                onPageChange={handlePageChange}
                onGoToNextPage={handleNextPage}
                onGoToPrevious={handlePreviousPage}
                onGoToFirstPage={() => handlePageChange(1)}
                onGoToLastPage={() => handlePageChange(articles.totalPages)}
              />
            </div>
          )}
        </div>
      ) : (
        <EmptySearchResult className="justify-start" />
      )}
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
        <EmptyTitle className="text-base sm:text-lg">No Results Found</EmptyTitle>
        <EmptyDescription className="text-sm sm:text-base">
          It looks like there are no articles found! Try a different search!
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
};

export default BlogCategory;
