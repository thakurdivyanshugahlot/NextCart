import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth-cookies";
import { redirect } from "next/navigation";
import Image from "next/image";
import ProfileEditForm from "@/components/ProfileEditForm";

export default async function ProfilePage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const userResult = await db.select().from(users).where(eq(users.id, session.id)).limit(1);
  
  if (userResult.length === 0) {
    redirect("/login");
  }

  const user = userResult[0];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="bg-primary h-32 relative">
          <div className="absolute -bottom-12 left-8">
            {user.profileIcon ? (
              <Image
                src={user.profileIcon}
                alt={user.name}
                width={96}
                height={96}
                className="rounded-full border-4 border-card bg-card object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full border-4 border-card bg-accent flex items-center justify-center text-primary text-3xl font-bold">
                {user.name[0].toUpperCase()}
              </div>
            )}
          </div>
        </div>
        
        <div className="pt-16 pb-8 px-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{user.name}</h1>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
            <span className="px-3 py-1 bg-accent text-primary text-xs font-semibold rounded-full uppercase">
              {user.role}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-t border-border">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Account Created</p>
              <p className="text-foreground">{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">User ID</p>
              <p className="text-foreground font-mono text-xs">{user.id}</p>
            </div>
          </div>

          <ProfileEditForm initialName={user.name} initialIcon={user.profileIcon} />
        </div>
      </div>
    </div>
  );
}
