import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getLocationFromCode } from "@/helpers/countryCodeFormatter";
import { getMonthNameFromNumber } from "@/helpers/dateFormatter";
import { cn } from "@/lib/utils";
import { blogPageRouteParams } from "@/models/adminModels/IBlog";
import { IArticle } from "@/models/applicantModels/IBlog";
import {
  getCategories,
  getMonthlyArticleCount,
  getTrendingArticles,
} from "@/services/common/blogService";
import { DoubleArrowDownIcon, DoubleArrowUpIcon } from "@radix-ui/react-icons";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Tag } from "lucide-react";
import { ComponentProps, useMemo, useState, useCallback, memo } from "react";
import { useNavigate, useParams } from "react-router-dom";

// Memoized TrendingArticle component
const TrendingArticle = memo(({ 
  article, 
  onNavigate 
}: { 
  article: any; 
  onNavigate: (location: string, category: string, id: number) => void;
}) => {
  const formattedDate = useMemo(
    () =>
      new Date(article.createdDate).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    [article.createdDate]
  );

  const handleClick = useCallback(() => {
    onNavigate(
      getLocationFromCode(article.location),
      article.category,
      article.id
    );
  }, [article.location, article.category, article.id, onNavigate]);

  return (
    <div className="flex gap-4 my-4">
      <img
        src={article.thumbnail}
        alt={article.title}
        className="object-fill w-40 h-28 aspect-video rounded-lg"
        loading="lazy"
        width={160}
        height={112}
      />
      <div className="flex flex-col justify-evenly text-muted-foreground">
        <p className="text-base font-semibold overflow-hidden line-clamp-2 text-ellipsis">
          {article.title}
        </p>
        <p className="text-base">{formattedDate}</p>
        <Button
          onClick={handleClick}
          variant={"link"}
          className="w-fit p-0"
        >
          Read more
          <ArrowRight />
        </Button>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return prevProps.article.id === nextProps.article.id;
});

TrendingArticle.displayName = "TrendingArticle";

// Memoized CategoryItem component
const CategoryItem = memo(({ 
  category, 
  country,
  onNavigate 
}: { 
  category: any;
  country?: string;
  onNavigate: (country: string, categoryName: string) => void;
}) => {
  const handleClick = useCallback(() => {
    onNavigate(
      country ?? category.country,
      category.categoryName
    );
  }, [country, category.country, category.categoryName, onNavigate]);

  return (
    <div
      className="text-base text-primary font-semibold justify-between flex h-fit p-2 rounded-md shadown-xl border w-full hover:scale-[1.01] hover:cursor-pointer transition-all duration-300 hover:bg-green-200 border-none"
      onClick={handleClick}
    >
      <p className="w-fit">
        {category.country && `(${category.country.toUpperCase()}) `}
        {category.categoryName}
      </p>
      <p>({category.count})</p>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.category.categoryName === nextProps.category.categoryName &&
    prevProps.category.count === nextProps.category.count &&
    prevProps.country === nextProps.country
  );
});

CategoryItem.displayName = "CategoryItem";

// Memoized MonthlyArchive component
const MonthlyArchive = memo(({ 
  monthCount, 
  country,
  onNavigate 
}: { 
  monthCount: any;
  country?: string;
  onNavigate: (month: number, country?: string) => void;
}) => {
  const monthName = useMemo(
    () => getMonthNameFromNumber(monthCount.month),
    [monthCount.month]
  );

  const handleClick = useCallback(() => {
    onNavigate(monthCount.month, country);
  }, [monthCount.month, country, onNavigate]);

  return (
    <div
      className="text-base text-primary font-semibold justify-between flex h-fit p-2 rounded-md shadown-xl border w-full hover:scale-[1.01] hover:cursor-pointer transition-all duration-300 hover:bg-green-200 border-none"
      onClick={handleClick}
    >
      <p className="w-24">{monthName}</p>
      <p>({monthCount.count})</p>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.monthCount.month === nextProps.monthCount.month &&
    prevProps.monthCount.count === nextProps.monthCount.count &&
    prevProps.country === nextProps.country
  );
});

MonthlyArchive.displayName = "MonthlyArchive";

// Memoized TagItem component
const TagItem = memo(({ 
  tag, 
  onNavigate 
}: { 
  tag: string;
  onNavigate: (tag: string) => void;
}) => {
  const handleClick = useCallback(() => {
    onNavigate(tag);
  }, [tag, onNavigate]);

  return (
    <div
      className="rounded-md text-primary bg-zinc-100 hover:bg-green-200 transition-all duration-300 hover:cursor-pointer px-4 text-lg flex gap-2 items-center shadow-md"
      onClick={handleClick}
    >
      <Tag size={20} />
      {tag}
    </div>
  );
}, (prevProps, nextProps) => {
  return prevProps.tag === nextProps.tag;
});

TagItem.displayName = "TagItem";

const BlogSideBar = () => {
  const navigate = useNavigate();
  const [showAllCategs, setShowAllCategs] = useState<boolean>(false);
  const { country, category, articleId } = useParams<blogPageRouteParams>();

  // Memoize query options to prevent recreation
  const categoriesQueryKey = useMemo(
    () => ["blog-categories", country],
    [country]
  );

  const trendingQueryKey = useMemo(
    () => ["trending-articles", country],
    [country]
  );

  const monthlyCountQueryKey = useMemo(
    () => ["blog-monthly-count", country],
    [country]
  );

  const articleQueryKey = useMemo(
    () => ["article", Number(articleId)],
    [articleId]
  );

  const { data: categories, isSuccess: categoriesIsSuccess } = useQuery({
    queryKey: categoriesQueryKey,
    queryFn: () => getCategories(country),
    staleTime: Infinity,
    enabled: !!country || country === undefined,
  });

  const { data: trendingArticles, isSuccess: trendingArticlesIsSuccess } =
    useQuery({
      queryKey: trendingQueryKey,
      queryFn: () => getTrendingArticles(country),
      staleTime: Infinity,
      enabled: !!country || country === undefined,
    });

  const { data: monthlyArticleCount, isSuccess: monthlyCountIsSuccess } =
    useQuery({
      queryKey: monthlyCountQueryKey,
      queryFn: () => getMonthlyArticleCount(country),
      staleTime: Infinity,
      enabled: !!country || country === undefined,
    });

  const { data: article } = useQuery<IArticle>({
    queryKey: articleQueryKey,
    enabled: !!articleId,
  });

  // Memoize displayed categories
  const displayedCategories = useMemo(() => {
    if (!categories) return [];
    return showAllCategs ? categories : categories.slice(0, 3);
  }, [categories, showAllCategs]);

  // Memoize article tags
  const articleTags = useMemo(() => {
    if (!article?.tags) return [];
    return article.tags.split(",").map(tag => tag.trim()).filter(Boolean);
  }, [article?.tags]);

  // Memoize navigation handlers
  const handleTrendingArticleNavigate = useCallback(
    (location: string, category: string, id: number) => {
      navigate(`/blog/${location}/${category}/${id}`);
    },
    [navigate]
  );

  const handleCategoryNavigate = useCallback(
    (countryParam: string, categoryName: string) => {
      navigate(`/blog/${countryParam}/${categoryName}`);
    },
    [navigate]
  );

  const handleMonthlyNavigate = useCallback(
    (month: number, countryParam?: string) => {
      navigate(
        `/blog/search/$month=${month}${countryParam ? `,${countryParam}` : ""}/`
      );
    },
    [navigate]
  );

  const handleTagNavigate = useCallback(
    (tag: string) => {
      navigate(`/blog/search/$tag=${tag}/`);
    },
    [navigate]
  );

  const toggleShowAllCategories = useCallback(() => {
    setShowAllCategs((prev) => !prev);
  }, []);

  // Memoize conditional rendering checks
  const hasTrendingArticles = useMemo(
    () => trendingArticlesIsSuccess && trendingArticles && trendingArticles.length > 0,
    [trendingArticlesIsSuccess, trendingArticles]
  );

  const hasCategories = useMemo(
    () => categoriesIsSuccess && categories && categories.length > 0,
    [categoriesIsSuccess, categories]
  );

  const hasMonthlyCount = useMemo(
    () => monthlyCountIsSuccess && monthlyArticleCount && monthlyArticleCount.length > 0,
    [monthlyCountIsSuccess, monthlyArticleCount]
  );

  const hasMoreThanThreeCategories = useMemo(
    () => categories && categories.length > 3,
    [categories]
  );

  return (
    <div className="flex flex-col gap-12 p-4 pt-10 sticky top-0 right-0 self-start">
      {/* Trending Articles */}
      {hasTrendingArticles && (
        <ListLayout header="TRENDING ARTICLES">
          {trendingArticles?.map((artc) => (
            <TrendingArticle
              key={artc.id}
              article={artc}
              onNavigate={handleTrendingArticleNavigate}
            />
          ))}
        </ListLayout>
      )}

      {/* Categories */}
      {hasCategories && (
        <ListLayout header="CATEGORIES">
          <div className="flex flex-col items-end gap-2">
            {displayedCategories.map((categ) => (
              <CategoryItem
                key={`${categ.country}-${categ.categoryName}`}
                category={categ}
                country={country}
                onNavigate={handleCategoryNavigate}
              />
            ))}
            {hasMoreThanThreeCategories && (
              <Button
                variant={"link"}
                className="flex gap-2 items-center text-primary"
                onClick={toggleShowAllCategories}
              >
                {!showAllCategs ? (
                  <DoubleArrowDownIcon />
                ) : (
                  <DoubleArrowUpIcon />
                )}
                View {!showAllCategs ? "more" : "less"}
                {!showAllCategs ? (
                  <DoubleArrowDownIcon />
                ) : (
                  <DoubleArrowUpIcon />
                )}
              </Button>
            )}
          </div>
        </ListLayout>
      )}

      {/* Archives */}
      {hasMonthlyCount && (
        <ListLayout header="ARCHIVES">
          <div className="grid grid-cols-2 gap-2">
            {monthlyArticleCount?.map((monthCount) => (
              <MonthlyArchive
                key={monthCount.month}
                monthCount={monthCount}
                country={country}
                onNavigate={handleMonthlyNavigate}
              />
            ))}
          </div>
        </ListLayout>
      )}

      {/* Tags */}
      {articleId && article && articleTags.length > 0 && (
        <ListLayout header="Tags">
          <div className="flex flex-wrap gap-2">
            {articleTags.map((tag) => (
              <TagItem
                key={tag}
                tag={tag}
                onNavigate={handleTagNavigate}
              />
            ))}
          </div>
        </ListLayout>
      )}
    </div>
  );
};

type ListLayoutProps = { header: string } & ComponentProps<"div">;

const ListLayout = memo(({ header, className, children, ...rest }: ListLayoutProps) => {
  return (
    <Card
      className={cn(
        "relative border-2 border-primary shadow-lg bg-slate-100",
        className,
      )}
      {...rest}
    >
      <div className="absolute -top-8 w-[90%] left-[5%] flex justify-center items-center text-3xl font-bold bg-primary rounded-lg text-white shadow-lg h-16">
        {header}
      </div>
      <CardContent className="pt-12">{children}</CardContent>
    </Card>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.header === nextProps.header &&
    prevProps.className === nextProps.className &&
    prevProps.children === nextProps.children
  );
});

ListLayout.displayName = "ListLayout";

export default memo(BlogSideBar);
