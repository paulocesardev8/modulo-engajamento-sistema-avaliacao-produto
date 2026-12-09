import { FeedbackSectionSkeleton } from "@/components/feedback/feedback-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductLoading() {
	return (
		<div className="space-y-16 sm:space-y-20" aria-busy="true">
			<span className="sr-only">Carregando produto…</span>
			<div className="space-y-8">
				<Skeleton className="h-3 w-40" />
				<div className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
					<Skeleton className="aspect-[4/3] w-full rounded-xl" />
					<div className="space-y-5">
						<Skeleton className="h-3 w-20" />
						<Skeleton className="h-12 w-4/5" />
						<Skeleton className="h-4 w-full" />
						<Skeleton className="h-4 w-2/3" />
						<Skeleton className="h-9 w-40" />
					</div>
				</div>
			</div>
			<div className="space-y-8">
				<Skeleton className="h-8 w-72" />
				<FeedbackSectionSkeleton />
			</div>
		</div>
	);
}
