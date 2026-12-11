import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
	AiSummaryCard,
	AiSummarySkeleton,
} from "@/components/feedback/ai-summary-card";
import { FeedbackForm } from "@/components/feedback/feedback-form";
import { FeedbackList } from "@/components/feedback/feedback-list";
import {
	FeedbackFormSkeleton,
	FeedbackSectionSkeleton,
} from "@/components/feedback/feedback-skeletons";
import { FeedbackSummary } from "@/components/feedback/feedback-summary";
import { ProductHero } from "@/components/feedback/product-hero";
import { SignInPrompt } from "@/components/feedback/sign-in-prompt";
import { getCurrentUser } from "@/lib/auth/current-user";
import { avatarUrl } from "@/lib/avatar";
import { getFeedbackSummary, listFeedbacks } from "@/lib/data/feedbacks";
import { getProductById } from "@/lib/data/product-detail";

export async function generateMetadata({
	params,
}: PageProps<"/products/[id]">): Promise<Metadata> {
	const { id } = await params;
	const product = await getProductById(id).catch(() => null);
	if (!product) return { title: "Produto não encontrado" };
	return {
		title: product.name,
		description: product.description ?? undefined,
	};
}

/**
 * Detalhes do produto (público): produto → resumo por IA → avaliações → formulário.
 * `params` é runtime data (sem generateStaticParams): o `loading.tsx` é o fallback da página.
 * Só o bloco de avaliação lê a sessão, atrás do próprio <Suspense>.
 */
export default async function ProductPage({
	params,
}: PageProps<"/products/[id]">) {
	const { id } = await params;
	const product = await getProductById(id);
	if (!product) notFound();

	return (
		<div className="space-y-16 sm:space-y-20">
			<ProductHero product={product} />

			<Suspense fallback={<AiSummarySkeleton />}>
				<AiSummaryCard productId={product.id} />
			</Suspense>

			<section aria-labelledby="feedbacks-heading" className="space-y-8">
				<header className="space-y-2">
					<p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
						Avaliações
					</p>
					<h2
						id="feedbacks-heading"
						className="font-display text-3xl font-semibold tracking-tight"
					>
						O que as pessoas dizem
					</h2>
				</header>

				<Suspense fallback={<FeedbackSectionSkeleton />}>
					<FeedbackSection productId={product.id} />
				</Suspense>
			</section>
		</div>
	);
}

async function FeedbackSection({ productId }: { productId: string }) {
	const feedbacks = await listFeedbacks(productId);
	const summary = getFeedbackSummary(feedbacks);
	const now = Date.now();

	return (
		<div className="grid gap-8 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-12">
			<aside className="lg:sticky lg:top-24 lg:self-start">
				<FeedbackSummary summary={summary} />
			</aside>

			<div className="min-w-0 space-y-10">
				<FeedbackList feedbacks={feedbacks} now={now} />

				<Suspense fallback={<FeedbackFormSkeleton />}>
					<FeedbackComposer productId={productId} />
				</Suspense>
			</div>
		</div>
	);
}

/** Lê a sessão: formulário para quem está logado, bloco de login para quem não está. */
async function FeedbackComposer({ productId }: { productId: string }) {
	const user = await getCurrentUser();
	if (!user) return <SignInPrompt productId={productId} />;

	return (
		<FeedbackForm
			productId={productId}
			author={{
				firstName: user.firstName,
				lastName: user.lastName,
				avatarUrl: avatarUrl(user.id),
			}}
		/>
	);
}
