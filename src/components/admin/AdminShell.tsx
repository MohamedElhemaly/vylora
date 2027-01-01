"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingCart,
  FileText,
  ShieldCheck,
  Users,
  BookOpen,
  MapPin,
  Stethoscope,
  AlertCircle,
  Settings,
  KeyRound,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/format";

const NAV_ITEMS = [
  { href: "/admin", label: "لوحة المتابعة", icon: LayoutDashboard },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/categories", label: "الفئات", icon: Layers },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart },
  { href: "/admin/content", label: "المحتوى والنصوص", icon: FileText },
  { href: "/admin/approvals", label: "الحملات والموافقات", icon: ShieldCheck },
  { href: "/admin/team", label: "الفريق العلمي", icon: Users },
  { href: "/admin/journal", label: "المجلة", icon: BookOpen },
  { href: "/admin/pharmacies", label: "الصيدليات", icon: MapPin },
  { href: "/admin/hcp", label: "حسابات المتخصصين", icon: Stethoscope },
  { href: "/admin/adverse-events", label: "بلاغات السلامة", icon: AlertCircle },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
  { href: "/admin/admins", label: "المديرون والسجل", icon: KeyRound },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: { name: string; email: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/admin";
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div dir="rtl" lang="ar" className="min-h-screen flex bg-[var(--cream)] text-[var(--ink)]">
      {/* Dark sidebar — 236px */}
      <aside className="no-print w-[236px] shrink-0 bg-[var(--ink)] text-[var(--cream-2)] flex flex-col border-e border-[var(--gold)]/30 sticky top-0 h-screen overflow-y-auto">
        <div className="px-5 py-6 border-b border-[var(--cream-2)]/10">
          <div dir="ltr" className="font-display-en text-[22px] tracking-[0.16em]">
            V<span className="text-[var(--gold-2)]">Y</span>LORA
          </div>
          <div className="text-[11px] text-[var(--gold-3)] mt-1">لوحة الإدارة</div>
        </div>

        <nav className="flex-1 py-3 px-2.5 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--r-sm)] text-[13.5px] transition-colors",
                  active
                    ? "bg-[var(--gold-2)] text-[#1C1B18] font-medium"
                    : "text-[var(--cream-2)]/80 hover:bg-[var(--ink-2)] hover:text-[var(--cream-2)]"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--cream-2)]/10 space-y-3 text-[12px]">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 text-[var(--gold-3)] hover:underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>عرض المتجر</span>
          </Link>
          <div className="text-[var(--cream-2)]/70 truncate">
            <div className="font-medium text-[var(--cream-2)] truncate">{admin.name}</div>
            <div>{admin.role === "owner" ? "مالك (Owner)" : "محرر (Editor)"}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-[var(--r-sm)] border border-[var(--goldline)] text-[var(--cream-2)] hover:bg-[var(--ink-2)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-x-auto">{children}</main>
    </div>
  );
}
