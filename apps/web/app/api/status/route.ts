import { claudeConfigured } from "@/lib/claude";
import { mcpConfigured, mockEnabled } from "@/lib/musinsa";

export function GET() {
  return Response.json({ claude: claudeConfigured(), musinsaMcp: mcpConfigured(), musinsaMock: mockEnabled() });
}
