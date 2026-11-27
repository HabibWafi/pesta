import { MCP_CAPABILITIES, MCP_PATH, MCP_PROTOCOL, MCP_SERVER } from "@/lib/mcp-tools";
import { SITE_ORIGIN } from "@/lib/site-identity";

export function GET() {
  return Response.json({
    version: "1.0",
    protocolVersion: MCP_PROTOCOL,
    serverInfo: MCP_SERVER,
    description: "Read-only access to published PeSTa pages and the public BPS Musi Rawas dataset catalogue.",
    documentationUrl: `${SITE_ORIGIN}/llms.txt`,
    transport: { type: "streamable-http", endpoint: `${SITE_ORIGIN}${MCP_PATH}` },
    capabilities: MCP_CAPABILITIES,
    authentication: { required: false },
  }, { headers: { "Cache-Control": "public, max-age=300" } });
}
