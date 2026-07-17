import { query, initDB } from "../../src/lib/db";

export async function onRequest(context: any) {
  try {
    initDB(context.env.DB);
    const { request } = context;

    if (request.method === "GET") {
      const result = await query("SELECT * FROM blogs ORDER BY created_at DESC");
      return Response.json(result.rows || []);
    }

    if (request.method === "POST") {
      const body = await request.json();
      const { title, content, images } = body;
      
      const id = crypto.randomUUID();
      const imagesJson = Array.isArray(images) ? JSON.stringify(images) : images;
      
      await query(
        "INSERT INTO blogs (id, title, content, images) VALUES (?, ?, ?, ?)",
        [id, title, content, imagesJson]
      );
      
      return Response.json({ success: true, id }, { status: 201 });
    }

    if (request.method === "DELETE") {
      const url = new URL(request.url);
      const id = url.searchParams.get("id");
      
      if (!id) {
        return Response.json({ error: "Missing blog ID" }, { status: 400 });
      }
      
      await query("DELETE FROM blogs WHERE id = ?", [id]);
      return Response.json({ success: true });
    }

    return new Response("Method not allowed", { status: 405 });
  } catch (error: any) {
    console.error("Blogs API Error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
