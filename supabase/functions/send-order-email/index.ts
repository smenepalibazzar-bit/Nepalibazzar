// Declare Deno for the IDE as it's provided by the Supabase runtime
declare const Deno: any;

// @ts-ignore: This is a Deno-only import from a URL
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const adminEmail = Deno.env.get("ADMIN_EMAIL");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface OrderEmailPayload {
  orderId: string;
  totalPrice: number;
  customerEmail: string;
  customerMobile: string;
  items: Array<{ name: string; quantity: number; price: number }>;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, totalPrice, customerEmail, customerMobile, items } = await req.json() as OrderEmailPayload;

    const itemsHtml = items
      .map(
        (item) => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.name}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">$${item.price.toFixed(2)}</td>
      </tr>
    `
      )
      .join("");

    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h1 style="color: #f97316;">New Order Received!</h1>
        <p>A new order has been placed on Sastocart.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="margin-top: 0; font-size: 18px;">Order Summary</h2>
          <p><strong>Order ID:</strong> ${orderId}</p>
          <p><strong>Total Price:</strong> $${totalPrice.toFixed(2)}</p>
        </div>

        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="margin-top: 0; font-size: 18px;">Customer Details</h2>
          <p><strong>Email:</strong> ${customerEmail}</p>
          <p><strong>Mobile:</strong> ${customerMobile}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <thead>
            <tr style="background: #f97316; color: white;">
              <th style="padding: 12px; text-align: left;">Item</th>
              <th style="padding: 12px; text-align: center;">Qty</th>
              <th style="padding: 12px; text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <p style="margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
          This is an automated notification from Sastocart Admin.
        </p>
      </div>
    `;

    const { data, error } = await resend.emails.send({
      from: "Sastocart <onboarding@resend.dev>",
      to: [adminEmail as string],
      subject: `New Order: ${orderId.slice(0, 8)}`,
      html: emailHtml,
    });

    if (error) {
      throw error;
    }

    return new Response(JSON.stringify({ success: true, data }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
