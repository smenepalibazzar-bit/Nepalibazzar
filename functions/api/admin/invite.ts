import { createClerkClient } from '@clerk/backend';
export async function onRequestPost(context: any) {
  try {
    const { request, env } = context;
    const body = await request.json();
    const { email, permissions } = body;

    const clerkClient = createClerkClient({ 
      secretKey: env.CLERK_SECRET_KEY,
      publishableKey: env.VITE_CLERK_PUBLISHABLE_KEY
    });

    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    let invitation;
    let isExistingUpgrade = false;
    try {
      invitation = await clerkClient.invitations.createInvitation({
        emailAddress: email,
        publicMetadata: {
          role: "subadmin",
          permissions: permissions || [],
        },
      });
    } catch (clerkError: any) {
      if (clerkError.errors && clerkError.errors[0]?.code === 'form_identifier_exists') {
        const userList = await clerkClient.users.getUserList({ emailAddress: [email] });
        const users = Array.isArray(userList) ? userList : userList.data;
        
        if (users && users.length > 0) {
          const clerkUser = users[0];
          await clerkClient.users.updateUserMetadata(clerkUser.id, {
            publicMetadata: {
              role: "subadmin",
              permissions: permissions || [],
            }
          });
          isExistingUpgrade = true;
        } else {
           return new Response(JSON.stringify({ error: "Failed to upgrade existing user: User not found in Clerk." }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        }
      } else {
        throw clerkError;
      }
    }

    const placeholderId = 'pending_subadmin_' + Date.now();
    await env.DB.prepare(`
      INSERT INTO users (id, email, name, role, permissions) 
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (email) 
      DO UPDATE SET role = excluded.role, permissions = excluded.permissions
    `).bind(
      placeholderId,
      email,
      'Sub Admin',
      'subadmin',
      JSON.stringify(permissions || [])
    ).run();

    if (isExistingUpgrade) {
      return new Response(JSON.stringify({ success: true, message: "Existing user upgraded to sub-admin successfully." }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify({ success: true, message: "Invitation sent successfully", invitation }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
