import { Card, CardContent } from "@/components/ui/card"

const CompanyCardSkeleton = () => {
    return (

        <div className="p-[2px] rounded-xl mb-4 h-fit">
            <Card className="relative bg-card">
                <CardContent className="py-4 space-y-2">
                    <div className="flex items-start gap-x-2">
                        <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                        <div className="space-y-2 w-full">
                            <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                            <div className="h-3 bg-muted animate-pulse rounded w-1/2" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="h-3 bg-muted animate-pulse rounded w-full" />
                        <div className="h-3 bg-muted animate-pulse rounded w-5/6" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default CompanyCardSkeleton;