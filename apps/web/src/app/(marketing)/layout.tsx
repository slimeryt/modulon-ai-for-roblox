import Link from "next/link";
import { MarketingNav } from "@/components/marketing-nav";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <MarketingNav />
      <div className="flex-1">{children}</div>
      <footer className="border-t border-white/10 py-8 text-center text-sm text-white/40">
        <div className="flex justify-center gap-6 mb-2">
          <Link href="/terms" className="hover:text-white">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-white">
            Privacy
          </Link>
          <Link href="/pricing" className="hover:text-white">
            Pricing
          </Link>
        </div>
        Not affiliated with Roblox Corporation.
      </footer>
    </div>
  );
}
