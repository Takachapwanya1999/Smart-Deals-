import { redirect } from "next/navigation";
import { Input } from "@/components/intake";
import { RequestNotice } from "@/components/request";
import { saveContent, saveSettings, saveStaff } from "@/lib/admin-actions";
import { staffSession } from "@/lib/staff";
import { management, staffRoles } from "@/lib/roles";
const settings = [
  ["email", "Email"],
  ["phone", "Mobile"],
  ["whatsapp", "WhatsApp number"],
  ["hours", "Operating hours"],
  ["address", "Office address"],
  ["map", "Google Maps link"],
  ["linkedin", "LinkedIn link"],
  ["facebook", "Facebook link"],
  ["tiktok", "TikTok link"],
  ["instagram", "Instagram link"],
];
function ContentForm({
  item,
}: {
  item?: { slug: string; title: string; body: string; published: boolean };
}) {
  return (
    <form className="form panel" action={saveContent}>
      <div className="fields">
        <Input field={{ name: "slug", label: "URL slug" }} value={item?.slug} />
        <Input field={{ name: "title", label: "Title" }} value={item?.title} />
      </div>
      <label className="field">
        Content
        <textarea
          name="body"
          required
          maxLength={30000}
          defaultValue={item?.body}
        />
      </label>
      <label className="check">
        <input
          name="published"
          type="checkbox"
          defaultChecked={item?.published}
        />{" "}
        Publish approved content
      </label>
      <button className="button blue">Save content</button>
    </form>
  );
}
export default async function Settings({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { db, role } = await staffSession();
  if (!management(role)) redirect("/admin");
  const [contact, content, staff] = await Promise.all([
    db.from("settings").select("*"),
    db.from("content").select("*").order("title").limit(100),
    role === "super_admin"
      ? db.from("staff").select("user_id,role").order("role")
      : null,
  ]);
  const map = Object.fromEntries(
    (contact.data ?? []).map((s) => [s.key, s.value]),
  );
  return (
    <>
      <RequestNotice notice={(await searchParams).notice} />
      <h2>Contact and company settings</h2>
      {contact.error ? (
        <p className="notice error">Contact settings could not be loaded.</p>
      ) : (
        <form action={saveSettings} className="panel form">
          {map.instagram && (
            <input type="hidden" name="hadInstagram" value="yes" />
          )}
          <div className="fields">
            {settings.map(([name, label]) => (
              <Input
                key={name}
                field={{ name, label, optional: true }}
                value={map[name]}
              />
            ))}
          </div>
          <button className="button blue">Save settings</button>
        </form>
      )}
      <h2>Resources and policies</h2>
      <details className="panel">
        <summary>
          <b>Add content</b>
        </summary>
        <ContentForm />
      </details>
      {content.data?.map((item) => (
        <details className="panel" key={item.slug}>
          <summary>
            <b>{item.title}</b> · {item.published ? "Published" : "Draft"}
          </summary>
          <ContentForm item={item} />
        </details>
      ))}
      {staff && (
        <>
          <h2>Staff access</h2>
          <form className="form panel" action={saveStaff}>
            <p>
              Create and verify the user in Supabase Auth first, then enter
              their user UUID to assign a role.
            </p>
            <Input field={{ name: "user", label: "User UUID" }} />
            <Input
              field={{
                name: "role",
                label: "Staff role",
                options: [...staffRoles],
              }}
            />
            <div className="actions">
              <button className="button blue">Assign role</button>
              <button
                className="button"
                name="intent"
                value="remove"
                formNoValidate
              >
                Remove role
              </button>
            </div>
          </form>
          {staff.data?.map((item) => (
            <p className="notice" key={item.user_id}>
              {item.user_id} · {item.role}
            </p>
          ))}
        </>
      )}
    </>
  );
}
