import { Skeleton } from "@/components/ui/skeleton";

export function FeedbackFormSkeleton() {
	return (
		<div className="space-y-5 rounded-xl border border-border bg-card p-6 sm:p-7">
			<div className="flex items-center gap-3">
				<Skeleton className="size-10 rounded-full" />
				<div className="space-y-2">
					<Skeleton className="h-5 w-48" />
					<Skeleton className="h-4 w-32" />
				</div>
			</div>
			<Skeleton className="h-11 w-60" />
			<Skeleton className="h-28 w-full" />
		</div>
	);
}

export function FeedbackSectionSkeleton() {
	return (
		<div className="grid gap-8 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-12">
			<Skeleton className="h-80 rounded-xl" />
			<div className="space-y-6">
				{[0, 1, 2].map((i) => (
					<div key={i} className="flex gap-4">
						<Skeleton className="size-10 shrink-0 rounded-full" />
						<div className="flex-1 space-y-2">
							<Skeleton className="h-4 w-40" />
							<Skeleton className="h-3 w-24" />
							<Skeleton className="h-12 w-full" />
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
