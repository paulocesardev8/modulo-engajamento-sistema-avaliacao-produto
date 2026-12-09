import { z } from "zod";

/** Tamanho padrão de página da home (listagem com scroll infinito). */
export const PRODUCTS_PAGE_SIZE = 12;
export const PRODUCTS_MAX_PAGE_SIZE = 48;

const httpUrl = (message: string) =>
	z
		.string()
		.trim()
		.max(2048, "URL muito longa")
		.pipe(z.url({ protocol: /^https?$/, message }));

/**
 * Body do POST /api/v1/products (inserção manual de produtos).
 * Campos em snake_case, espelhando as colunas da tabela `products`.
 */
export const createProductSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Informe o nome do produto")
		.max(120, "Nome muito longo (máx. 120 caracteres)"),
	description: z
		.string()
		.trim()
		.max(1000, "Descrição muito longa (máx. 1000 caracteres)")
		.optional()
		.transform((value) => (value ? value : undefined)),
	external_link: httpUrl("Informe um link externo http(s) válido"),
	image_url: httpUrl("Informe uma URL de imagem http(s) válida").optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

/** Query string do GET /api/v1/products. */
export const listProductsQuerySchema = z.object({
	limit: z.coerce
		.number()
		.int("limit deve ser um inteiro")
		.min(1, "limit deve ser ≥ 1")
		.max(PRODUCTS_MAX_PAGE_SIZE, `limit deve ser ≤ ${PRODUCTS_MAX_PAGE_SIZE}`)
		.default(PRODUCTS_PAGE_SIZE),
	cursor: z.string().min(1).max(512).optional(),
});

/** Produto público (o que a API e a home expõem). Serializável. */
export type Product = {
	id: string;
	name: string;
	description: string | null;
	imageUrl: string | null;
	externalLink: string;
};

/** Página da listagem: `nextCursor` é `null` quando não há mais itens. */
export type ProductsPage = {
	items: Product[];
	nextCursor: string | null;
};
