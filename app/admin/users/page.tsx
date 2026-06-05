import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyAdmin } from "@/lib/auth-cookies";
import { redirect } from "next/navigation";
import UserRoleToggle from "./UserRoleToggle";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) redirect("/");

  const allUsers = await db.select().from(users).orderBy(users.createdAt);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-8">User Management</h1>
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-muted border-b border-border">
            <tr>
              <th className="px-6 py-4 font-semibold">User</th>
              <th className="px-6 py-4 font-semibold">Email</th>
              <th className="px-6 py-4 font-semibold">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {allUsers.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 font-medium">{user.name}</td>
                <td className="px-6 py-4 text-muted-foreground">{user.email}</td>
                <td className="px-6 py-4">
                  <UserRoleToggle userId={user.id} currentRole={user.role} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
