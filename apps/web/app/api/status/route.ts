import { claudeConfigured, claudeMock } from "@/lib/claude";
import { mcpConfigured, mockEnabled } from "@/lib/musinsa";

export function GET() {
  return Response.json({ claude: claudeConfigured(), claudeMock: claudeMock(), musinsaMcp: mcpConfigured(), musinsaMock: mockEnabled() });
}
