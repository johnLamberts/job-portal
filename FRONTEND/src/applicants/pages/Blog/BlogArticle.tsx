import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import { getLocationFromCode } from "@/helpers/countryCodeFormatter";
import { blogPageRouteParams } from "@/models/adminModels/IBlog";
import {
  getBlogById,
  getRelatedArticles,
  incrementArticleViewCount,
} from "@/services/common/blogService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { memo, Suspense, useCallback, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Skeleton } from "@mui/material";
import { ArticleMetadata } from "./Components/ArticleMetaData";
import { AuthorCard } from "./Components/AuthorCard";
import RelatedArticleCarousel from "./Components/RelatedArticleCarousel/RelatedArticleCarousel";

const ArticleSkeleton = memo(() => (
  <div className="p-2 sm:p-4 flex flex-col space-y-4 sm:space-y-6">
    <div className="space-y-3 sm:space-y-4">
      <Skeleton className="h-8 sm:h-10 md:h-12 w-full sm:w-3/4" />
      <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-0">
        <Skeleton className="h-5 sm:h-6 w-48 sm:w-64" />
        <div className="space-y-2">
          <Skeleton className="h-3 sm:h-4 w-40 sm:w-48" />
          <Skeleton className="h-3 sm:h-4 w-40 sm:w-48" />
        </div>
      </div>
    </div>
    <Skeleton className="w-full aspect-video" />
    <div className="space-y-2 sm:space-y-3">
      <Skeleton className="h-3 sm:h-4 w-full" />
      <Skeleton className="h-3 sm:h-4 w-full" />
      <Skeleton className="h-3 sm:h-4 w-5/6" />
    </div>
  </div>
));

ArticleSkeleton.displayName = "ArticleSkeleton";

const RelatedArticlesSkeleton = memo(() => (
  <div className="mt-4 py-4">
    <Skeleton className="h-8 sm:h-10 w-48 sm:w-64 mb-4" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 m-2 sm:m-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-video w-full" />
          <Skeleton className="h-5 sm:h-6 w-3/4 mx-auto" />
          <div className="flex gap-2 justify-center flex-wrap">
            <Skeleton className="h-6 sm:h-8 w-16 sm:w-20" />
            <Skeleton className="h-6 sm:h-8 w-16 sm:w-20" />
            <Skeleton className="h-6 sm:h-8 w-16 sm:w-20" />
          </div>
        </div>
      ))}
    </div>
  </div>
));

RelatedArticlesSkeleton.displayName = "RelatedArticlesSkeleton";

interface BlogArticleProps {
  previewArticleId?: number;
}

const BlogArticle = ({ previewArticleId }: BlogArticleProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    country,
    category,
    articleId: routeArticleId,
  } = useParams<blogPageRouteParams>();

  const activeArticleId = useMemo(
    () => previewArticleId ?? Number(routeArticleId),
    [previewArticleId, routeArticleId]
  );

  // Fetch article data
  const {
    data: article,
    isSuccess: articleIsSuccess,
    isLoading: articleIsLoading,
  } = useQuery({
    queryKey: ["article", activeArticleId],
    queryFn: () => getBlogById(Number(activeArticleId)),
    enabled: !!activeArticleId,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  });

  // Fetch related articles
  const {
    data: relatedArticles,
    isSuccess: relatedArticlesIsSuccess,
    isLoading: relatedArticlesIsLoading,
  } = useQuery({
    queryKey: ["relatedArticles", activeArticleId],
    queryFn: () => getRelatedArticles(Number(activeArticleId)),
    enabled: !!activeArticleId,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  });

  // Increment view count
  const incrementViewCountMutation = useMutation({
    mutationFn: incrementArticleViewCount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["article", activeArticleId] });
    },
    onError: (error) => {
      console.error("Failed to increment view count:", error);
    },
  });

  useEffect(() => {
    if (!activeArticleId) return;
    incrementViewCountMutation.mutate(Number(activeArticleId));
  }, [activeArticleId]);

  const handleViewMoreByAuthor = useCallback(() => {
    if (article) {
      navigate(`/blog/search/$author=${article.authorName}/`);
    }
  }, [article, navigate]);

  const handleRelatedArticleClick = useCallback(
    (location: string, category: string, id: string) => {
      const url = `/blog/${getLocationFromCode(location)}/${category}/${id}`;
      navigate(url);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [navigate]
  );

  if (articleIsLoading) {
    return <ArticleSkeleton />;
  }

  return (
    <div className="p-2 sm:p-4 flex flex-col">
      {articleIsSuccess && article && (
        <article className="flex flex-col">
          <header className="mb-4 sm:mb-6">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-3 sm:mb-4">
              {article.title}
            </h1>
            <ArticleMetadata
              authorName={article.authorName}
              minutesRead={article.minutesRead}
              createdDate={article.createdDate}
              updatedDate={article.updatedDate}
            />
          </header>

          <div className="mb-4 sm:mb-6">
            <img
              src={article.thumbnail}
              alt={article.title}
              className="w-full aspect-video object-cover rounded-lg shadow-lg"
              loading="eager"
            />
          </div>

          <section className="mb-4 sm:mb-6">
            <Suspense fallback={<Skeleton className="h-32 sm:h-40 w-full" />}>
              <BasicTextEditor
                editorVal={article.header}
                className="h-fit text-sm sm:text-base"
                readonly
              />
            </Suspense>
          </section>

          <section className="mb-4 sm:mb-6">
            <Suspense
              fallback={<Skeleton className="h-64 sm:h-80 md:h-96 w-full" />}
            >
              <BasicTextEditor
                editorVal={article.body}
                className="h-fit text-sm sm:text-base"
                readonly
              />
            </Suspense>
          </section>

          <section className="mb-4 sm:mb-6">
            <Suspense fallback={<Skeleton className="h-32 sm:h-40 w-full" />}>
              <BasicTextEditor
                editorVal={article.footer}
                className="h-fit text-sm sm:text-base"
                readonly
              />
            </Suspense>
          </section>

          <AuthorCard
            authorName={article.authorName}
            authorPicture={article.authorPicture}
            authorDetails={article.authorDetails}
            onViewMore={handleViewMoreByAuthor}
          />
        </article>
      )}

      {relatedArticlesIsLoading && previewArticleId === undefined && (
        <RelatedArticlesSkeleton />
      )}

      {relatedArticlesIsSuccess &&
        relatedArticles &&
        relatedArticles.length > 0 &&
        previewArticleId === undefined && (
          <aside className="mt-6 sm:mt-8 py-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-4 sm:mb-6">
              Related Articles
            </h2>
            <RelatedArticleCarousel
              slides={relatedArticles}
              options={{ loop: true }}
              onNavigate={handleRelatedArticleClick}
            />
          </aside>
        )}
    </div>
  );
};

export default memo(BlogArticle);
