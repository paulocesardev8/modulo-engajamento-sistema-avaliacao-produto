import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
	variable: "--font-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

// Face de display com personalidade editorial (headlines/marca).
const bricolage = Bricolage_Grotesque({
	variable: "--font-display",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: {
		default: "Módulo de Engajamento",
		template: "%s · Módulo de Engajamento",
	},
	description: "Módulo de engajamento — sistema de avaliação de produto",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="pt-BR"
			suppressHydrationWarning
			className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full antialiased`}
		>
			<body className="min-h-full flex flex-col">
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
