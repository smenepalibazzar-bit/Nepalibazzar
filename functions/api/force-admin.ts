export async function onRequestGet(context: any) {
  try {
    const { env } = context;
    await env.DB.prepare("UPDATE users SET role = 'admin' WHERE email = ?").bind('sme.nepalibazzar@gmail.com').run();
    await env.DB.prepare("UPDATE users SET role = 'user' WHERE email = ?").bind('info.sastocart@gmail.com').run();
    return new Response(JSON.stringify({
      status: 'success',
      message: 'Role upgraded to superadmin for sme.nepalibazzar@gmail.com and demoted for info.sastocart@gmail.com'
    }), { headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({
      status: 'error',
      message: error.message || 'Internal server error'
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
