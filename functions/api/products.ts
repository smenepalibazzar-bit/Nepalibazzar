import { query, initDB } from "../../src/lib/db";

export async function onRequest(context: any) {
  try {
    initDB(context.env.DB);
    const { request } = context;
    
    if (request.method === "GET") {
      const url = new URL(request.url);
      const id = url.searchParams.get("id");
      if (id) {
        const result = await query("SELECT * FROM products WHERE id = ?", [id]);
        return Response.json(result.rows[0] || null);
      }
      const result = await query("SELECT * FROM products ORDER BY created_at DESC");
      return Response.json(result.rows || []);
    }
    
    if (request.method === "POST" || request.method === "PUT") {
      const isEditing = request.method === "PUT";
      
      // We might still receive JSON for stock updates, let's check content type
      const contentType = request.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const body = await request.json();
        const { id, stock } = body;
        if (!id || stock === undefined) return new Response("Bad Request", { status: 400 });
        await query("UPDATE products SET stock = ? WHERE id = ?", [stock, id]);
        return Response.json({ success: true });
      }

      const formData = await request.formData();
      const id = formData.get("id");
      const name = formData.get("name");
      const description = formData.get("description");
      const price = parseFloat(formData.get("price"));
      const category = formData.get("category");
      const stock = parseInt(formData.get("stock"), 10);
      const existing_images_str = formData.get("existing_images");
      const specifications = formData.get("specifications");

      let finalImages: string[] = [];
      if (existing_images_str) {
        try {
          finalImages = JSON.parse(existing_images_str);
        } catch (e) {}
      }

      // Extract new image files
      const images = formData.getAll("images");
      
      // TODO: Replace this Base64 conversion with a real Bucket upload (e.g., Cloudflare R2 or Supabase Storage)
      // This is a temporary robust solution for immediate testing.
      for (const image of images) {
        if (image instanceof File) {
          const arrayBuffer = await image.arrayBuffer();
          // Convert ArrayBuffer to Base64 in standard JS (no Node Buffer)
          let binary = '';
          const bytes = new Uint8Array(arrayBuffer);
          const len = bytes.byteLength;
          for (let i = 0; i < len; i++) {
              binary += String.fromCharCode(bytes[i]);
          }
          const base64String = btoa(binary);
          const dataUrl = `data:${image.type};base64,${base64String}`;
          finalImages.push(dataUrl);
        }
      }

      const pgArrayLiteral = `{${finalImages.map(url => `"${url}"`).join(",")}}`;
      const primaryImageUrl = finalImages[0] || "";

      if (isEditing) {
        await query(
          "UPDATE products SET name = ?, description = ?, price = ?, category = ?, stock = ?, image_urls = ?, image_url = ?, specifications = ? WHERE id = ?",
          [name, description, price, category, stock, pgArrayLiteral, primaryImageUrl, specifications, id]
        );
      } else {
        await query(
          "INSERT INTO products (id, name, description, price, category, stock, image_urls, image_url, specifications) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [id, name, description, price, category, stock, pgArrayLiteral, primaryImageUrl, specifications]
        );
      }

      return Response.json({ success: true });
    }
    
    if (request.method === "DELETE") {
      const url = new URL(request.url);
      const id = url.searchParams.get("id");
      const force = url.searchParams.get("force") === "true";
      if (!id) return new Response("Bad Request", { status: 400 });
      
      try {
        if (force) {
          await query("DELETE FROM order_items WHERE product_id = ?", [id]);
        }
        await query("DELETE FROM products WHERE id = ?", [id]);
        return Response.json({ success: true });
      } catch (err: any) {
        return Response.json({ error: err.message }, { status: 500 });
      }
    }
    
    return new Response("Method not allowed", { status: 405 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
