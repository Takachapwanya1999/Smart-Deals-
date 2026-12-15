import Link from "next/link";
import { Suspense } from "react";
import { WorkspaceLoading } from "@/components/skeletons";
import { PageIntro } from "@/components/site";
import { staffSession } from "@/lib/staff";
import { finance, management, operates } from "@/lib/roles";
export const metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading />}>
      <StaffWorkspace>{children}</StaffWorkspace>
    </Suspense>
  );
}
async function StaffWorkspace({ children }: { children: React.ReactNode }) {
  const { role } = await staffSession();
  return (
    <>
      <PageIntro
        label="Administration"
        title="Operations workspace."
        description={role.replaceAll("_", " ")}
      />
      <section className="section">
        <div className="shell stack">
          <nav className="actions" aria-label="Administration">
            <Link className="button blue" href="/admin">
              Dashboard & enquiries
            </Link>
            {operates(role, "vehicles") && (
              <Link className="button" href="/admin/vehicles">
                Vehicle inventory
              </Link>
            )}
            {management(role) && (
              <>
                <Link className="button" href="/admin/clients">
                  Clients
                </Link>
                <Link className="button" href="/admin/settings">
                  Settings, content & staff
                </Link>
              </>
            )}
            {finance(role) && (
              <a className="button" href="/api/reports/enquiries">
                Download enquiry report
              </a>
            )}
            <Link className="button" href="/portal">
              Client portal
            </Link>
          </nav>
          {children}
        </div>
      </section>
    </>
  );
}
