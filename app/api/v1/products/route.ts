import { createHash, timingSafeEqual } from "node:crypto";
import { nanoid } from "nanoid";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import {
	decodeCursor,
	insertProduct,
	listProducts,
	PRODUCTS_CACHE_TAG,
} from "@/lib/data/products";
import {
	createProductSchema,
	listProductsQuerySchema,
} from "@/lib/validations/product";

/**
 * GET /api/v1/products?limit=12&cursor=...
 * Listagem pública, paginada por cursor (keyset em created_at desc, id desc).
 * 200 → { items, nextCursor } (sem produtos: { items: [], nextCursor: null }).
 */
export async function GET(request: NextRequest) {
	const params = request.nextUrl.searchParams;
	const parsed = listProductsQuerySchema.safeParse({
		limit: params.get("limit") ?? undefined,
		cursor: params.get("cursor") ?? undefined,
	});
	if (!parsed.success) {
		return NextResponse.json(
			{
				error: "Parâmetros inválidos",
				issues: parsed.error.flatten().fieldErrors,
			},
			{ status: 400 },
		);
	}

	const { limit, cursor: rawCursor } = parsed.data;
	const cursor = rawCursor ? decodeCursor(rawCursor) : null;
	if (rawCursor && !cursor) {
		return NextResponse.json({ error: "Cursor inválido" }, { status: 400 });
	}

	try {
		const { items, nextCursor } = await listProducts({ limit, cursor });
		return NextResponse.json({ items, nextCursor }, { status: 200 });
	} catch (error) {
		console.error("[products] erro ao listar:", error);
		return NextResponse.json(
			{ error: "Não foi possível listar os produtos" },
			{ status: 500 },
		);
	}
}

/** Compara a chave em tempo constante (hash para igualar os tamanhos). */
function isValidAdminKey(received: string | null): boolean {
	const expected = process.env.ADMIN_API_KEY;
	if (!expected || !received) return false;
	const a = createHash("sha256").update(received).digest();
	const b = createHash("sha256").update(expected).digest();
	return timingSafeEqual(a, b);
}

/**
 * POST /api/v1/products — inserção manual de produtos.
 * Protegido pelo header `x-admin-key` (= ADMIN_API_KEY).
 * Body JSON: { name, external_link, description?, image_url? }. 201 → { product }.
 */
export async function POST(request: NextRequest) {
	if (!isValidAdminKey(request.headers.get("x-admin-key"))) {
		return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json(
			{ error: "Corpo da requisição não é um JSON válido" },
			{ status: 400 },
		);
	}

	const parsed = createProductSchema.safeParse(body);
	if (!parsed.success) {
		return NextResponse.json(
			{
				error: "Dados inválidos",
				issues: parsed.error.flatten().fieldErrors,
			},
			{ status: 400 },
		);
	}

	try {
		const product = await insertProduct(nanoid(), parsed.data);
		// Route Handler não tem updateTag: expira já, para o produto aparecer
		// no topo da home na próxima visita (leitura bloqueante, sem stale).
		revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 });
		return NextResponse.json({ product }, { status: 201 });
	} catch (error) {
		console.error("[products] erro ao inserir:", error);
		return NextResponse.json(
			{ error: "Não foi possível cadastrar o produto" },
			{ status: 500 },
		);
	}
}
