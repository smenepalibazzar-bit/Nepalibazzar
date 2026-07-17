import { createClerkClient } from '@clerk/backend';
export async function onRequestGet(context: any) {
  try {
    const { env } = context;
    const result = await env.DB.prepare(`
      SELECT id, email, name, role, permissions 
      FROM users 
      WHERE role IN ('superadmin', 'subadmin')
    `).all();
    return new Response(JSON.stringify(result.results), { headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}

export async function onRequestDelete(context: any) {
  try {
    const { request, env } = context;
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

    const clerkClient = createClerkClient({ 
      secretKey: env.CLERK_SECRET_KEY,
      publishableKey: env.VITE_CLERK_PUBLISHABLE_KEY
    });

    const payload = await clerkClient.verifyToken(token, {
      secretKey: env.CLERK_SECRET_KEY,
    });
    
    const userId = payload.sub;
    const user = await clerkClient.users.getUser(userId);
    const requesterEmail = user.emailAddresses[0]?.emailAddress;

    if (requesterEmail !== 'sme.nepalibazzar@gmail.com') {
      return new Response(JSON.stringify({ error: "Forbidden: Super Admin access required." }), { status: 403 });
    }

    const body = await request.json();
    const { email } = body;
    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), { status: 400 });
    }

    await env.DB.prepare("DELETE FROM users WHERE email = ?").bind(email).run();

    const userList = await clerkClient.users.getUserList({ emailAddress: [email] });
    const clerkUsers = Array.isArray(userList) ? userList : userList.data;
    
    if (clerkUsers && clerkUsers.length > 0) {
      const targetClerkUser = clerkUsers[0];
      await clerkClient.users.updateUserMetadata(targetClerkUser.id, {
        publicMetadata: {
          role: 'user',
          permissions: []
        }
      });
    }

    return new Response(JSON.stringify({ success: true, message: "Sub-admin removed successfully." }), { headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
