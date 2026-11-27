export const MCP_PATH = "/mcp";
export const MCP_PROTOCOL = "2025-11-25";
export const MCP_SERVER = { name: "pesta-musirawas", title: "PeSTa BPS Kabupaten Musi Rawas", version: "1.0.0" };
export const MCP_CAPABILITIES = { tools: { listChanged: false } };
export const MAX_QUERY_LENGTH = 100;

export const PUBLIC_TOOLS = [
  {
    name: "list_public_pages",
    description: "Find public PeSTa pages for statistical services, contact details, and terms of use.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: "find_statistical_datasets",
    description: "Search the published BPS Musi Rawas dataset catalogue by keyword. Returns up to ten results with links to the dataset, source and CSV.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", minLength: 1, maxLength: MAX_QUERY_LENGTH } },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
  },
] as const;
