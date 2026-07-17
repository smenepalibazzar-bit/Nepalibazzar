import { createClerkClient } from '@clerk/backend';
export async function onRequestGet(context: any) {
  try {
    const { env } = context;
    const result = await env.DB.prepare("SELECT value FROM store_settings WHERE key = 'monthly_target'").all();
    if (result.results.length > 0) {
      let val = result.results[0].value;
      if (typeof val === 'string') val = JSON.parse(val);
      return new Response(JSON.stringify({ target: val.target }), { headers: { 'Content-Type': 'application/json' } });
    } else {
      return new Response(JSON.stringify({ target: 600000 }), { headers: { 'Content-Type': 'application/json' } });
    }
  } catch (error: any) {
    return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}

export async function onRequestPost(context: any) {
  try {
    const { request, env } = context;
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { 'Content-Type': 'application/json' } });

    const clerkClient = createClerkClient({ 
      secretKey: env.CLERK_SECRET_KEY,
      publishableKey: env.VITE_CLERK_PUBLISHABLE_KEY
    });

    const payload = await clerkClient.verifyToken(token, {
      secretKey: env.CLERK_SECRET_KEY,
    });
    
    const userId = payload.sub;
    const user = await clerkClient.users.getUser(userId);
    const userEmail = user.emailAddresses[0]?.emailAddress;

    const SUPER_ADMIN = 'sme.nepalibazzar@gmail.com';

    if (!userEmail || userEmail !== SUPER_ADMIN) {
      return new Response(JSON.stringify({ error: "Forbidden: Super Admin access required." }), { status: 403, headers: { 'Content-Type': 'application/json' } });
    }

    const body = await request.json();
    const { target } = body;
    if (typeof target !== 'number') {
      return new Response(JSON.stringify({ error: "Target must be a number" }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    await env.DB.prepare(`
      INSERT INTO store_settings (key, value)
      VALUES ('monthly_target', ?)
      ON CONFLICT (key) DO UPDATE SET value = excluded.value
    `).bind(JSON.stringify({ target })).run();

    return new Response(JSON.stringify({ success: true, target }), { headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
