import { ApprovalRecordView } from "@/components/pages/SecondaryPages";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ApprovalRecordView locale="en" id={id} />;
}
