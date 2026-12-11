import { nanoid } from "nanoid";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import {
	decodeCursor,
	findProductByExternalLink,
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

/**
 * POST /api/v1/products — cadastro de produtos.
 * Público: sem autenticação, por decisão do projeto (recebe dados do n8n).
 * Body JSON: { name, link, image?, description? }.
 * 201 → { product, created: true }; link já cadastrado → 200 { product, created: false }.
 */
export async function POST(request: NextRequest) {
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
		// Mesmo link já cadastrado: não duplica (o n8n reenvia a lista toda a cada execução)
		const existing = await findProductByExternalLink(parsed.data.external_link);
		if (existing) {
			return NextResponse.json(
				{ product: existing, created: false },
				{ status: 200 },
			);
		}

		const product = await insertProduct(nanoid(), parsed.data);
		// Route Handler não tem updateTag: expira já, para o produto aparecer
		// no topo da home na próxima visita (leitura bloqueante, sem stale).
		revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 });
		return NextResponse.json({ product, created: true }, { status: 201 });
	} catch (error) {
		console.error("[products] erro ao inserir:", error);
		return NextResponse.json(
			{ error: "Não foi possível cadastrar o produto" },
			{ status: 500 },
		);
	}
}
