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
 * Body do POST /api/v1/products: { name, link, image?, description? }.
 * A saída já vem com os nomes das colunas da tabela `products`
 * (link → external_link, image → image_url).
 */
export const createProductSchema = z
	.object({
		name: z
			.string()
			.trim()
			.min(1, "Informe o nome do produto")
			.max(120, "Nome muito longo (máx. 120 caracteres)"),
		link: httpUrl("Informe um link http(s) válido"),
		image: httpUrl("Informe uma URL de imagem http(s) válida").optional(),
		description: z
			.string()
			.trim()
			.max(1000, "Descrição muito longa (máx. 1000 caracteres)")
			.optional()
			.transform((value) => (value ? value : undefined)),
	})
	.transform(({ name, link, image, description }) => ({
		name,
		description,
		external_link: link,
		image_url: image,
	}));

export type CreateProductInput = z.output<typeof createProductSchema>;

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
