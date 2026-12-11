import "server-only";

/** Dados enviados ao n8n quando uma avaliação é publicada. Sem e-mail do autor. */
export type FeedbackCreatedEvent = {
	event: "feedback.created";
	feedback: {
		id: string;
		score: number;
		comment: string;
		createdAt: string;
	};
	product: { id: string; name: string };
	author: { id: string; firstName: string; lastName: string };
};

const TIMEOUT_MS = 5_000;

/**
 * Avisa o webhook do n8n (`N8N_FEEDBACK_WEBHOOK_URL`) sobre uma nova avaliação.
 * Sem a variável, não faz nada. Nunca lança: uma falha do n8n não pode
 * afetar quem avaliou, então só fica registrada no log.
 */
export async function notifyFeedbackCreated(
	payload: FeedbackCreatedEvent,
): Promise<void> {
	const url = process.env.N8N_FEEDBACK_WEBHOOK_URL;
	if (!url) return;

	try {
		const response = await fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
		if (!response.ok) {
			console.error(
				`[n8n] webhook respondeu ${response.status} para a avaliação ${payload.feedback.id}`,
			);
		}
	} catch (error) {
		console.error("[n8n] falha ao chamar o webhook:", error);
	}
}
