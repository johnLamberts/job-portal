import { IArticle } from "@/models/applicantModels/IBlog";
import { Card, CardContent } from "@mui/material";
import { Tag } from "lucide-react";
import { memo, useMemo, useCallback } from "react";
import TagsPopover from "./TagsPopover";
import { Separator } from "@/components/ui/separator";

interface RelatedArticleCardProps {
  article: IArticle;
  onNavigate: (location: string, category: string, id: string) => void;
}

const RelatedArticleCard = memo(
  ({ article, onNavigate }: RelatedArticleCardProps) => {
    const tags = useMemo(() => article.tags.split(","), [article.tags]);
    const displayedTags = useMemo(() => tags.slice(0, 3), [tags]);
    const hasMoreTags = useMemo(() => tags.length > 3, [tags]);

    const handleClick = useCallback(() => {
      onNavigate(article.location, article.category, String(article.id));
    }, [article, onNavigate]);

    return (
      <Card
        onClick={handleClick}
        className="p-2 flex flex-col gap-2 shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer h-full"
      >
        <CardContent className="p-0 flex flex-col justify-between h-full gap-3">
          <div className="space-y-3">
            <img
              src={article.thumbnail}
              alt={article.title}
              className="aspect-video w-full object-cover rounded-lg"
              loading="lazy"
            />
            <p className="text-lg text-center font-semibold line-clamp-2 px-2">
              {article.title}
            </p>
          </div>

          <div className="w-full flex flex-col items-center gap-2 pb-2">
            <Separator orientation="horizontal" className="w-[90%]" />
            <div className="flex flex-wrap gap-2 justify-center px-2">
              {displayedTags.map((tag, index) => (
                <div
                  key={index}
                  className="rounded-md bg-zinc-100 text-primary hover:bg-green-200 transition-all duration-300 px-3 py-1 text-sm flex items-center shadow-sm"
                >
                  <Tag className="h-3 w-3 mr-1" />
                  {tag.trim()}
                </div>
              ))}
              {hasMoreTags && <TagsPopover artcTags={article.tags} />}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  },
  (prevProps, nextProps) => {
    return prevProps.article.id === nextProps.article.id;
  },
);

RelatedArticleCard.displayName = "RelatedArticleCard";

export { RelatedArticleCard };
