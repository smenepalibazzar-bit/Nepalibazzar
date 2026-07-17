export async function onRequestGet(context: any) {
  try {
    const { request, env } = context;
    const url = new URL(request.url);
    const email = url.searchParams.get('email');
    
    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    if (email === "sme.nepalibazzar@gmail.com") {
      return new Response(JSON.stringify({ 
        role: "superadmin", 
        permissions: ["dashboard", "orders", "products", "customers", "blog", "team", "settings"] 
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    const result = await env.DB.prepare("SELECT role, permissions FROM users WHERE email = ?").bind(email).all();

    if (result.results.length === 0) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify(result.results[0]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
