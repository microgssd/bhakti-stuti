import { requireAdmin } from "@/lib/admin";
import { authEnabled } from "@/lib/supabase/server";
import AdminNav from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

/** The lamp-lit frame around every admin page. Each page checks for an admin itself; others see the normal 404. */
export default async function AdminLayout(props: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const params = await props.params;

  const {
    children
  } = props;

  if (!authEnabled() || !(await requireAdmin())) return children;
  return (
    <div className="adm">
      <div className="adm-lights" aria-hidden="true"><i /><i /><i /></div>
      <div className="adm-lay">
        <AdminNav lang={params.lang} />
        <div>{children}</div>
      </div>
    </div>
  );
}
