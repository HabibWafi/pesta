import { buatMarkdownPublik } from "@/lib/public-site";
import { SITE_LINK_HEADER } from "@/lib/site-identity";

export async function GET() {
  return new Response(await buatMarkdownPublik(false), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Language": "id",
      Link: SITE_LINK_HEADER,
      Vary: "Accept",
    },
  });
}
