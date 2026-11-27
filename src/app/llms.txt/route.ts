import { buatMarkdownPublik } from "@/lib/public-site";

export async function GET() {
  return new Response(await buatMarkdownPublik(true), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
