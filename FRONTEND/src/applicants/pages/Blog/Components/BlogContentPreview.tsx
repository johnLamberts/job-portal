import { cn } from "@/lib/utils";
import { memo } from "react";


interface ContentPreviewProps {
    content: string;
    className?: string;
    maxLines?: number;
}


const ContentPreview = memo(({ content, className, maxLines = 5 }: ContentPreviewProps) => {
    return (
        <div
            className={cn(
                "prose prose-sm max-w-none overflow-hidden",
                "prose-headings:text-foreground prose-headings:font-semibold prose-headings:mb-2",
                "prose-p:text-foreground prose-p:leading-loose prose-p:mb-3",
                "prose-a:text-primary prose-a:no-underline hover:prose-a:underline",
                "prose-strong:font-semibold prose-strong:text-foreground",
                "prose-em:italic prose-em:text-foreground",
                "prose-ul:list-disc prose-ul:ml-4 prose-ol:list-decimal prose-ol:ml-4",
                "prose-li:text-foreground prose-li:leading-relaxed",
                "prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-4",
                "prose-code:text-primary prose-code:bg-muted prose-code:px-1 prose-code:rounded",
                maxLines && `line-clamp-${maxLines}`,
                className
            )}
            dangerouslySetInnerHTML={{ __html: content }}
        />
    );
})

ContentPreview.displayName = "ContentPreview";

export { ContentPreview }