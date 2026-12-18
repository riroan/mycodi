import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg p-6 text-ink">
      <div className="max-w-sm text-center">
        <p className="text-[2.5rem] font-bold tabular-nums text-mute">404</p>
        <h1 className="mt-1 text-[1.25rem] font-bold">없는 화면이에요</h1>
        <Link href="/today" className="mt-5 inline-grid min-h-11 place-items-center rounded-2xl bg-ink px-5 text-[0.9375rem] font-semibold text-bg">
          오늘 화면으로
        </Link>
      </div>
    </main>
  );
}
