import "server-only";

import { cacheTag } from "next/cache";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import {
	type CreateProductInput,
	PRODUCTS_PAGE_SIZE,
	type Product,
	type ProductsPage,
} from "@/lib/validations/product";

/** Tag de cache da listagem — invalidada pelo POST /api/v1/products. */
export const PRODUCTS_CACHE_TAG = "products";

const PUBLIC_COLUMNS = "id, name, description, image_url, external_link";
// created_at entra no select só para montar o cursor; não é exposto.
const LIST_COLUMNS = `${PUBLIC_COLUMNS}, created_at`;

type ProductRow = {
	id: string;
	name: string;
	description: string | null;
	image_url: string | null;
	external_link: string;
};

type ProductListRow = ProductRow & { created_at: string };

function toProduct(row: ProductRow): Product {
	return {
		id: row.id,
		name: row.name,
		description: row.description,
		imageUrl: row.image_url,
		externalLink: row.external_link,
	};
}

// ---------------------------------------------------------------------------
// Cursor (keyset): base64url de { c: created_at, i: id }.
// Guardamos o created_at exatamente como veio do Postgres (microssegundos),
// sem passar por Date — senão a precisão se perde e itens seriam pulados.
// ---------------------------------------------------------------------------

export type ProductsCursor = { createdAt: string; id: string };

const TIMESTAMP_RE =
	/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(\.\d{1,6})?(Z|[+-]\d{2}(:?\d{2})?)$/;
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

function encodeCursor(row: ProductListRow): string {
	return Buffer.from(
		JSON.stringify({ c: row.created_at, i: row.id }),
		"utf8",
	).toString("base64url");
}

/**
 * Decodifica e valida o cursor. Retorna `null` se for inválido.
 * A validação estrita (regex) também impede injeção no filtro do PostgREST.
 */
export function decodeCursor(raw: string): ProductsCursor | null {
	try {
		const parsed: unknown = JSON.parse(
			Buffer.from(raw, "base64url").toString("utf8"),
		);
		if (typeof parsed !== "object" || parsed === null) return null;
		const { c, i } = parsed as Record<string, unknown>;
		if (typeof c !== "string" || typeof i !== "string") return null;
		if (!TIMESTAMP_RE.test(c) || !ID_RE.test(i)) return null;
		return { createdAt: c, id: i };
	} catch {
		return null;
	}
}

// ---------------------------------------------------------------------------
// Consultas
// ---------------------------------------------------------------------------

type ListOptions = {
	limit?: number;
	cursor?: ProductsCursor | null;
	withTotal?: boolean;
};

/**
 * Lista produtos em ordem (created_at desc, id desc) com paginação keyset.
 * Busca `limit + 1` linhas para saber se existe próxima página.
 * Lança erro em falha do banco.
 */
export async function listProducts({
	limit = PRODUCTS_PAGE_SIZE,
	cursor = null,
	withTotal = false,
}: ListOptions = {}): Promise<ProductsPage & { total: number | null }> {
	const supabase = createSupabaseAdmin();

	let query = supabase
		.from("products")
		.select(LIST_COLUMNS, withTotal ? { count: "exact" } : undefined)
		.order("created_at", { ascending: false })
		.order("id", { ascending: false })
		.limit(limit + 1);

	if (cursor) {
		// (created_at, id) < (cursor.createdAt, cursor.id)
		const c = `"${cursor.createdAt}"`;
		query = query.or(
			`created_at.lt.${c},and(created_at.eq.${c},id.lt.${cursor.id})`,
		);
	}

	const { data, error, count } = await query;
	if (error) {
		throw new Error(`[products] falha ao listar: ${error.message}`);
	}

	const rows = (data ?? []) as ProductListRow[];
	const hasMore = rows.length > limit;
	const pageRows = hasMore ? rows.slice(0, limit) : rows;
	const last = pageRows.at(-1);

	return {
		items: pageRows.map(toProduct),
		nextCursor: hasMore && last ? encodeCursor(last) : null,
		total: withTotal ? (count ?? pageRows.length) : null,
	};
}

/**
 * Primeira página da home, cacheada (entra no static shell).
 * Invalidada por `revalidateTag(PRODUCTS_CACHE_TAG, ...)` no POST.
 */
export async function getFirstProductsPage(): Promise<
	ProductsPage & { total: number }
> {
	"use cache";
	cacheTag(PRODUCTS_CACHE_TAG);

	const page = await listProducts({
		limit: PRODUCTS_PAGE_SIZE,
		withTotal: true,
	});
	return {
		items: page.items,
		nextCursor: page.nextCursor,
		total: page.total ?? 0,
	};
}

/** Produto já cadastrado com este link externo, ou `null`. Lança erro em falha do banco. */
export async function findProductByExternalLink(
	externalLink: string,
): Promise<Product | null> {
	const supabase = createSupabaseAdmin();
	const { data, error } = await supabase
		.from("products")
		.select(PUBLIC_COLUMNS)
		.eq("external_link", externalLink)
		.limit(1)
		.maybeSingle();

	if (error) {
		throw new Error(`[products] falha ao buscar por link: ${error.message}`);
	}
	return data ? toProduct(data as ProductRow) : null;
}

/** Insere um produto (id nanoid gerado pelo chamador) e retorna o registro público. */
export async function insertProduct(
	id: string,
	input: CreateProductInput,
): Promise<Product> {
	const supabase = createSupabaseAdmin();
	const now = new Date().toISOString();

	const { data, error } = await supabase
		.from("products")
		.insert({
			id,
			name: input.name,
			description: input.description ?? null,
			image_url: input.image_url ?? null,
			external_link: input.external_link,
			score: false,
			created_at: now,
			updated_at: now,
		})
		.select(PUBLIC_COLUMNS)
		.single();

	if (error || !data) {
		throw new Error(
			`[products] falha ao inserir: ${error?.message ?? "sem retorno"}`,
		);
	}
	return toProduct(data as ProductRow);
}
