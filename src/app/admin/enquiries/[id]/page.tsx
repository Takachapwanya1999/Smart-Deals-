import { notFound } from "next/navigation";
import { z } from "zod";
import { RequestDetail } from "@/components/request";
import { staffSession } from "@/lib/staff";
export default async function AdminEnquiry({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { role, user } = await staffSession();
  return (
    <RequestDetail
      id={id}
      userId={user.id}
      role={role}
      notice={(await searchParams).notice}
    />
  );
}
