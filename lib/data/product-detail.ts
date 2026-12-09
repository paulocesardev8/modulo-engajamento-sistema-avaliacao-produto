import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createSupabaseAdmin } from "@/lib/supabase/server";

export type ProductDetail = {
	id: string;
	name: string;
	description: string | null;
	imageUrl: string | null;
	externalLink: string;
};

type ProductRow = {
	id: string;
	name: string;
	description: string | null;
	image_url: string | null;
	external_link: string;
};

/**
 * Produto pelo id, ou `null` se não existir.
 * Cacheado no servidor (produtos mudam pouco); invalidável pela tag `product:{id}`.
 * Lança em erro de banco (cai no error boundary) — `null` significa só "não existe".
 */
export async function getProductById(
	id: string,
): Promise<ProductDetail | null> {
	"use cache";
	cacheTag(`product:${id}`);
	cacheLife("hours");

	const supabase = createSupabaseAdmin();
	const { data, error } = await supabase
		.from("products")
		.select("id, name, description, image_url, external_link")
		.eq("id", id)
		.maybeSingle<ProductRow>();

	if (error) {
		throw new Error(`Falha ao buscar produto: ${error.message}`);
	}
	if (!data) return null;

	return {
		id: data.id,
		name: data.name,
		description: data.description,
		imageUrl: data.image_url,
		externalLink: data.external_link,
	};
}
