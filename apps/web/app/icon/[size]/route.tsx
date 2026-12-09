import { ImageResponse } from "next/og";
import { AppMark } from "@/components/AppMark";

export async function GET(_req: Request, ctx: { params: Promise<{ size: string }> }) {
  const { size } = await ctx.params;
  const s = size === "512" ? 512 : 192;
  return new ImageResponse(<AppMark size={s} />, { width: s, height: s });
}
