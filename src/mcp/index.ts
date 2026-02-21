import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import prisma from "../models/prisma";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const server = new Server(
  {
    name: "crm-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * List available tools for the CRM MCP server.
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "search_clients",
        description: "Search for clients by name, email, or tax ID. Use this to find a client's UUID.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search query (name, email, or tax ID)",
            },
          },
          required: ["query"],
        },
      },
      {
        name: "get_client_engagement_history",
        description: "Retrieve a detailed engagement history for a specific client, including notes and service lines.",
        inputSchema: {
          type: "object",
          properties: {
            clientId: {
              type: "string",
              description: "The unique UUID of the client",
            },
          },
          required: ["clientId"],
        },
      },
      {
        name: "search_notes",
        description: "Search for notes across all clients and engagements using keywords.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search keywords for notes content",
            },
          },
          required: ["query"],
        },
      },
    ],
  };
});

/**
 * Handle tool calls.
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "search_clients") {
      const query = (args?.query as string) || "";
      
      // Use PostgreSQL Full-Text Search for high performance (GIN index)
      const clients: any[] = await prisma.$queryRaw`
        SELECT *, ts_rank(search_vector, plainto_tsquery('english', ${query})) as rank
        FROM "Client"
        WHERE search_vector @@ plainto_tsquery('english', ${query})
        ORDER BY rank DESC
        LIMIT 10;
      `;

      if (clients.length === 0) {
        return {
          content: [{ type: "text", text: `No clients found matching query: "${query}"` }],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(clients, null, 2),
          },
        ],
      };
    }

    if (name === "search_notes") {
      const query = (args?.query as string) || "";
      
      const notes: any[] = await prisma.$queryRaw`
        SELECT n.*, u.username as author_name, ts_rank(n.search_vector, plainto_tsquery('english', ${query})) as rank
        FROM "Note" n
        JOIN "User" u ON n."authorId" = u.id
        WHERE n.search_vector @@ plainto_tsquery('english', ${query})
        ORDER BY rank DESC
        LIMIT 20;
      `;

      if (notes.length === 0) {
        return {
          content: [{ type: "text", text: `No notes found matching query: "${query}"` }],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(notes, null, 2),
          },
        ],
      };
    }

    if (name === "get_client_engagement_history") {
      const clientId = args?.clientId as string;
      
      const client = await prisma.client.findUnique({
        where: { id: clientId },
      });

      if (!client) {
        return {
          content: [{ type: "text", text: `Client with ID ${clientId} not found.` }],
          isError: true,
        };
      }

      const engagements = await prisma.engagement.findMany({
        where: { clientId },
        include: {
          lineOfService: true,
          notes: {
            include: {
              author: {
                select: { username: true }
              }
            }
          },
          documentMetadata: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return {
        content: [
          {
            type: "text",
            text: `Engagement history for client: ${client.name}\n\n` + JSON.stringify(engagements, null, 2),
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (error: any) {
    return {
      content: [
        {
          type: "text",
          text: `Error executing tool ${name}: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

/**
 * Start the MCP server using stdio transport.
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("CRM MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in MCP server:", error);
  process.exit(1);
});
