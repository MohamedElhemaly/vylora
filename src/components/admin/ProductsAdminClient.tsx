"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, AlertTriangle, Upload, Trash2 } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Field, Select, Textarea, Checkbox } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { SaleModeBadge } from "@/components/ui/SaleModeBadge";
import { Table } from "@/components/ui/TableAndEmpty";
import { formatPrice } from "@/lib/format";
import type { SaleMode } from "@/db/schema";

interface ProductRow {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  categoryId: string;
  categoryNameAr: string;
  saleMode: SaleMode;
  effectiveSaleMode: SaleMode;
  overridesCategoryMode: boolean;
  price: number;
  compareAtPrice: number | null;
  vatRate: number;
  stock: number;
  lowStockThreshold: number;
  sku: string;
  shortAr: string;
  shortEn: string;
  descriptionAr: string;
  descriptionEn: string;
  ingredientsAr: string;
  ingredientsEn: string;
  usageAr: string;
  usageEn: string;
  edaNotificationNo: string;
  nfsaRegNo: string;
  gmpRef: string;
  dosageForm: string;
  strength: string;
  manufacturer: string;
  schedule: string;
  featured: boolean;
  isNew: boolean;
  bestseller: boolean;
  status: "draft" | "published" | "archived";
  sort: number;
  images: { fileId: string; altAr: string; altEn: string }[];
}

export function ProductsAdminClient({
  initialProducts,
  categories,
  adminRole,
}: {
  initialProducts: ProductRow[];
  categories: { id: string; nameAr: string; saleMode: SaleMode }[];
  adminRole: "owner" | "editor";
}) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [filterMode, setFilterMode] = React.useState("all");
  const [filterCat, setFilterCat] = React.useState("all");
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");

  // Claims dialog state
  const [claimsWarning, setClaimsWarning] = React.useState<{
    violations: { field: string; term: string; snippet: string }[];
    signature: string;
  } | null>(null);

  const [form, setForm] = React.useState<Omit<ProductRow, "id" | "categoryNameAr" | "effectiveSaleMode">>({
    slug: "",
    nameAr: "",
    nameEn: "",
    categoryId: categories[0]?.id || "",
    saleMode: "buy",
    overridesCategoryMode: false,
    price: 0,
    compareAtPrice: null,
    vatRate: 0.14,
    stock: 0,
    lowStockThreshold: 10,
    sku: "",
    shortAr: "",
    shortEn: "",
    descriptionAr: "",
    descriptionEn: "",
    ingredientsAr: "",
    ingredientsEn: "",
    usageAr: "",
    usageEn: "",
    edaNotificationNo: "",
    nfsaRegNo: "",
    gmpRef: "",
    dosageForm: "",
    strength: "",
    manufacturer: "VYLORA PHARMA",
    schedule: "",
    featured: false,
    isNew: false,
    bestseller: false,
    status: "published",
    sort: 0,
    images: [],
  });

  const openNew = () => {
    setEditingId(null);
    setError("");
    setClaimsWarning(null);
    setForm({
      slug: "",
      nameAr: "",
      nameEn: "",
      categoryId: categories[0]?.id || "",
      saleMode: "buy",
      overridesCategoryMode: false,
      price: 0,
      compareAtPrice: null,
      vatRate: 0.14,
      stock: 0,
      lowStockThreshold: 10,
      sku: `VYL-${Date.now().toString().slice(-4)}`,
      shortAr: "",
      shortEn: "",
      descriptionAr: "",
      descriptionEn: "",
      ingredientsAr: "",
      ingredientsEn: "",
      usageAr: "",
      usageEn: "",
      edaNotificationNo: "",
      nfsaRegNo: "",
      gmpRef: "",
      dosageForm: "",
      strength: "",
      manufacturer: "VYLORA PHARMA",
      schedule: "",
      featured: false,
      isNew: false,
      bestseller: false,
      status: "published",
      sort: 0,
      images: [],
    });
    setDrawerOpen(true);
  };

  const openEdit = (p: ProductRow) => {
    setEditingId(p.id);
    setError("");
    setClaimsWarning(null);
    setForm({
      slug: p.slug,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      categoryId: p.categoryId,
      saleMode: p.saleMode,
      overridesCategoryMode: p.overridesCategoryMode,
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      vatRate: p.vatRate,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      sku: p.sku,
      shortAr: p.shortAr,
      shortEn: p.shortEn,
      descriptionAr: p.descriptionAr,
      descriptionEn: p.descriptionEn,
      ingredientsAr: p.ingredientsAr,
      ingredientsEn: p.ingredientsEn,
      usageAr: p.usageAr,
      usageEn: p.usageEn,
      edaNotificationNo: p.edaNotificationNo,
      nfsaRegNo: p.nfsaRegNo,
      gmpRef: p.gmpRef,
      dosageForm: p.dosageForm,
      strength: p.strength,
      manufacturer: p.manufacturer,
      schedule: p.schedule,
      featured: p.featured,
      isNew: p.isNew,
      bestseller: p.bestseller,
      status: p.status,
      sort: p.sort,
      images: p.images || [],
    });
    setDrawerOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.set("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "فشل رفع الصورة");
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { fileId: data.id, altAr: prev.nameAr, altEn: prev.nameEn }],
    }));
  };

  const handleSave = async (overrideSig?: string) => {
    setError("");
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/products/${editingId}` : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price) || 0,
          compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
          stock: Number(form.stock) || 0,
          lowStockThreshold: Number(form.lowStockThreshold) || 10,
          sort: Number(form.sort) || 0,
          overrideClaimsSignature: overrideSig,
        }),
      });
      const data = await res.json();
      if (res.status === 422 && data.code === "CLAIMS_VIOLATION") {
        setClaimsWarning({ violations: data.violations, signature: data.signature });
        return;
      }
      if (!res.ok) {
        setError(data.error || "تعذر الحفظ");
        return;
      }
      setClaimsWarning(null);
      setDrawerOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const filtered = initialProducts.filter((p) => {
    if (filterMode !== "all" && p.effectiveSaleMode !== filterMode) return false;
    if (filterCat !== "all" && p.categoryId !== filterCat) return false;
    if (
      search &&
      !p.nameAr.includes(search) &&
      !p.nameEn.toLowerCase().includes(search.toLowerCase()) &&
      !p.sku.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const isRef = form.saleMode === "reference";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold">المنتجات</h1>
          <p className="text-[13px] text-[var(--muted)]">
            يتضمن فحص الادعاءات العلاجية المحظورة تلقائيًا عند الحفظ.
          </p>
        </div>
        <Button type="button" variant="gold" onClick={openNew}>
          <Plus className="w-4 h-4" />
          <span>منتج جديد</span>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="ابحث بالاسم أو SKU…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-h-[42px] px-3.5 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] text-[14px] w-64"
        />
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="min-h-[42px] px-3.5 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] text-[13.5px]"
        >
          <option value="all">كل الفئات</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.nameAr}</option>
          ))}
        </select>
        <select
          value={filterMode}
          onChange={(e) => setFilterMode(e.target.value)}
          className="min-h-[42px] px-3.5 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] text-[13.5px]"
        >
          <option value="all">كل أوضاع البيع</option>
          <option value="buy">قابل للبيع</option>
          <option value="pharmacy_only">صيدليات فقط</option>
          <option value="reference">للمتخصصين فقط</option>
          <option value="hidden">مخفي</option>
        </select>
      </div>

      <Table headers={["الصورة", "الاسم", "الفئة", "وضع البيع", "السعر", "المخزون", "الحالة", "إجراء"]}>
        {filtered.map((p) => (
          <tr key={p.id}>
            <td className="px-4 py-2.5">
              {p.images[0] ? (
                <img
                  src={`/api/files/${p.images[0].fileId}`}
                  alt={p.nameAr}
                  className="w-10 h-10 object-cover rounded-[var(--r-sm)] border border-[var(--line)]"
                />
              ) : (
                <div className="w-10 h-10 bg-[var(--sand)] rounded-[var(--r-sm)]" />
              )}
            </td>
            <td className="px-4 py-2.5">
              <div className="font-medium text-[var(--ink)]">{p.nameAr}</div>
              <div dir="ltr" className="text-[11px] font-mono text-[var(--muted)] text-end">{p.sku}</div>
            </td>
            <td className="px-4 py-2.5">{p.categoryNameAr}</td>
            <td className="px-4 py-2.5">
              <SaleModeBadge mode={p.effectiveSaleMode} locale="ar" />
            </td>
            <td className="px-4 py-2.5">
              {p.effectiveSaleMode === "buy" ? formatPrice(p.price, "ar") : "—"}
            </td>
            <td className="px-4 py-2.5">
              {p.effectiveSaleMode === "buy" ? p.stock : "—"}
            </td>
            <td className="px-4 py-2.5">
              {p.status === "published" ? "منشور" : p.status === "draft" ? "مسودة" : "مؤرشف"}
            </td>
            <td className="px-4 py-2.5">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="inline-flex items-center gap-1 text-[var(--gold)] hover:text-[var(--ink)] cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>تعديل</span>
              </button>
            </td>
          </tr>
        ))}
      </Table>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingId ? "تعديل منتج" : "منتج جديد"}
        widthClass="max-w-[640px]"
        footer={
          <div className="flex items-center justify-end gap-3">
            <Button variant="ghost" onClick={() => setDrawerOpen(false)}>إلغاء</Button>
            <Button variant="gold" disabled={saving} onClick={() => handleSave()}>
              {saving ? "جارٍ الحفظ…" : "حفظ المنتج"}
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          {error && (
            <div className="p-3 bg-[#F6DCD8] text-[#7E3124] border border-[#7E3124]/30 rounded-[var(--r-sm)] text-[13px]">
              {error}
            </div>
          )}

          {/* Claims Checker Warning Dialog */}
          {claimsWarning && (
            <div className="p-4 bg-[#F5E4C3] border border-[#A3691A] rounded-[var(--r-sm)] space-y-3 text-[13px]">
              <div className="flex items-center gap-2 font-bold text-[#8C5C12]">
                <AlertTriangle className="w-4 h-4" />
                <span>تم رصد مصطلحات دعائية محظورة</span>
              </div>
              <ul className="space-y-1.5 list-disc ps-5 text-[var(--ink-2)]">
                {claimsWarning.violations.map((v, i) => (
                  <li key={i}>
                    المصطلح <strong>«{v.term}»</strong> في حقل <code>{v.field}</code>:{" "}
                    <span className="italic">"{v.snippet}"</span>
                  </li>
                ))}
              </ul>
              <p className="text-[12px] text-[var(--ink-2)]">
                أعد صياغة النص ليصف العناية والإحساس فقط، دون ادّعاء علاجي.
              </p>
              {adminRole === "owner" ? (
                <Button
                  type="button"
                  variant="dark"
                  size="sm"
                  onClick={() => handleSave(claimsWarning.signature)}
                >
                  تجاوز بصلاحية المالك وتسجيل في السجل
                </Button>
              ) : (
                <p className="text-[12px] text-[#7E3124] font-medium">
                  التجاوز يتطلب صلاحية المالك (Owner).
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="الاسم بالعربية" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} required />
            <Field label="الاسم بالإنجليزية" dir="ltr" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Slug" dir="ltr" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
            <Field label="SKU" dir="ltr" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
            <Select label="الفئة" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
            </Select>
          </div>

          {/* Sale mode radio with legal explanation */}
          <div className="p-4 bg-[var(--cream)] border border-[var(--goldline)] rounded-[var(--r-sm)] space-y-2.5">
            <div className="text-[13px] font-bold">وضع البيع القانوني (sale_mode)</div>
            {(
              [
                ["buy", "قابل للبيع (buy)", "سعر معروض، مخزون، سلة، ودفع عند الاستلام (تجميل مُخطَر / مكمّل NFSA)."],
                ["pharmacy_only", "صيدليات فقط (pharmacy_only)", "بلا سعر وبلا سلة. يظهر «متاح في الصيدليات» فقط (مكمّل تكميلي EDA)."],
                ["reference", "للمتخصصين فقط (reference)", "دواء بوصفة خلف بوابة التحقق. لا ترويج ولا أسعار."],
                ["hidden", "مخفي (hidden)", "غير معروض في المتجر."],
              ] as const
            ).map(([val, label, desc]) => (
              <label key={val} className="flex items-start gap-2.5 cursor-pointer text-[13px]">
                <input
                  type="radio"
                  name="saleMode"
                  checked={form.saleMode === val}
                  onChange={() => setForm({ ...form, saleMode: val, overridesCategoryMode: true })}
                  className="mt-1 accent-[#A97F32]"
                />
                <span>
                  <strong className="block">{label}</strong>
                  <span className="text-[12px] text-[var(--muted)]">{desc}</span>
                </span>
              </label>
            ))}
            <Checkbox
              id="override-cat"
              checked={form.overridesCategoryMode}
              onChange={(e) => setForm({ ...form, overridesCategoryMode: e.target.checked })}
              label="تجاوز وضع الفئة الافتراضي لهذا المنتج"
            />
          </div>

          {!isRef && (
            <div className="grid grid-cols-3 gap-4">
              <Field label="السعر (ج.م)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
              <Field label="السعر قبل الخصم" type="number" value={form.compareAtPrice ?? ""} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value ? Number(e.target.value) : null })} />
              <Field label="المخزون" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
            </div>
          )}

          {isRef ? (
            <div className="p-4 bg-[var(--green)] text-[var(--cream-2)] rounded-[var(--r-sm)] text-[13px]">
              الأدوية لا تُروَّج للجمهور. البيانات المرجعية فقط. تم إغلاق حقول الوصف التسويقي تلقائيًا.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="وصف مختصر (عربي)" value={form.shortAr} onChange={(e) => setForm({ ...form, shortAr: e.target.value })} />
                <Field label="Short Description (EN)" dir="ltr" value={form.shortEn} onChange={(e) => setForm({ ...form, shortEn: e.target.value })} />
              </div>
              <Textarea label="الوصف الكامل (عربي)" value={form.descriptionAr} onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })} />
              <Textarea label="Full Description (EN)" dir="ltr" value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} />
              <Textarea label="طريقة الاستخدام (عربي)" value={form.usageAr} onChange={(e) => setForm({ ...form, usageAr: e.target.value })} />
              <Textarea label="المكوّنات (INCI)" dir="ltr" value={form.ingredientsAr} onChange={(e) => setForm({ ...form, ingredientsAr: e.target.value })} />
            </>
          )}

          {/* Registration fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="رقم إخطار/تسجيل EDA" dir="ltr" value={form.edaNotificationNo} onChange={(e) => setForm({ ...form, edaNotificationNo: e.target.value })} />
            <Field label="رقم تسجيل NFSA" dir="ltr" value={form.nfsaRegNo} onChange={(e) => setForm({ ...form, nfsaRegNo: e.target.value })} />
            <Field label="مرجع GMP" dir="ltr" value={form.gmpRef} onChange={(e) => setForm({ ...form, gmpRef: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="الشكل الدوائي" value={form.dosageForm} onChange={(e) => setForm({ ...form, dosageForm: e.target.value })} />
            <Field label="التركيز" dir="ltr" value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} />
            <Field label="الشركة المصنّعة" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
            <Field label="جدول الصرف" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} />
          </div>

          {/* Images */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium">الصور (تُضغط تلقائيًا إلى WebP ≤ 250KB)</span>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--goldline)] rounded-[var(--r-sm)] text-[12.5px] cursor-pointer hover:border-[var(--gold)]">
                <Upload className="w-3.5 h-3.5" />
                <span>رفع صورة</span>
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.images.map((img, i) => (
                <div key={img.fileId} className="relative w-16 h-16 border border-[var(--line)] rounded-[var(--r-sm)] overflow-hidden">
                  <img src={`/api/files/${img.fileId}`} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, images: form.images.filter((_, idx) => idx !== i) })}
                    className="absolute top-0.5 end-0.5 p-0.5 bg-[#1C1B18]/80 text-white rounded-full cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Select label="الحالة" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ProductRow["status"] })}>
              <option value="published">منشور</option>
              <option value="draft">مسودة</option>
              <option value="archived">مؤرشف</option>
            </Select>
            <Checkbox id="f-feat" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} label="مختار بالرئيسية" />
            <Checkbox id="f-best" checked={form.bestseller} onChange={(e) => setForm({ ...form, bestseller: e.target.checked })} label="الأكثر مبيعًا" />
            <Checkbox id="f-new" checked={form.isNew} onChange={(e) => setForm({ ...form, isNew: e.target.checked })} label="جديد" />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
