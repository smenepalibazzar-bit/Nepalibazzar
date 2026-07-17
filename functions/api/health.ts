export async function onRequestGet(context: any) {
  try {
    const { env } = context;
    const result = await env.DB.prepare("SELECT * FROM store_settings LIMIT 1;").all();
    return new Response(JSON.stringify({
      status: 'success',
      message: 'Database connected successfully! (Cloudflare D1)',
      data: result.results
    }), { headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({
      status: 'error',
      message: error.message || 'Internal server error'
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
