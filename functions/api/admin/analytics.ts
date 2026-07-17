import { query, initDB } from "../../../src/lib/db";

export async function onRequest(context: any) {
  try {
    initDB(context.env.DB);
    
    if (context.request.method !== "GET") {
      return new Response("Method not allowed", { status: 405 });
    }

    // 1. Total Sales
    const salesResult = await query(`
      SELECT SUM(total_price) as total_sales 
      FROM orders 
      WHERE status != 'Cancelled' AND status != 'Rejected'
    `);
    const totalSales = Number(salesResult.rows[0]?.total_sales) || 0;

    // 2. Total Orders
    const ordersResult = await query(`SELECT COUNT(*) as total_orders FROM orders`);
    const totalOrders = Number(ordersResult.rows[0]?.total_orders) || 0;

    // 3. Total Customers
    let totalCustomers = 0;
    try {
      const customersResult = await query(`SELECT COUNT(*) as total_customers FROM users`);
      totalCustomers = Number(customersResult.rows[0]?.total_customers) || 0;
    } catch (e) {
      try {
         const profilesResult = await query(`SELECT COUNT(*) as total_customers FROM profiles`);
         totalCustomers = Number(profilesResult.rows[0]?.total_customers) || 0;
      } catch (err) {
         const distinctUsers = await query(`SELECT COUNT(DISTINCT user_id) as total_customers FROM orders`);
         totalCustomers = Number(distinctUsers.rows[0]?.total_customers) || 0;
      }
    }

    // 4. Revenue Analytics (Last 7 days) SQLite compatible
    const revenueAnalyticsResult = await query(`
      SELECT 
        date(created_at) as raw_date,
        SUM(total_price) as revenue,
        COUNT(id) as orders
      FROM orders
      WHERE date(created_at) >= date('now', '-7 days')
        AND status != 'Cancelled' AND status != 'Rejected'
      GROUP BY date(created_at)
      ORDER BY raw_date ASC
    `);
    
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    const revenueAnalytics = revenueAnalyticsResult.rows.map(r => {
      const d = new Date(r.raw_date as string);
      const formattedDate = !isNaN(d.getTime()) ? `${months[d.getMonth()]} ${d.getDate()}` : r.raw_date;
      
      return {
        date: formattedDate,
        revenue: Number(r.revenue) || 0,
        orders: Number(r.orders) || 0,
        raw_date: r.raw_date
      };
    });

    // 5. Top Categories
    const topCategoriesResult = await query(`
      SELECT 
        p.category as name,
        SUM(oi.price * oi.quantity) as value
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.status != 'Cancelled' AND o.status != 'Rejected'
      GROUP BY p.category
      ORDER BY value DESC
      LIMIT 5
    `);

    const topCategories = topCategoriesResult.rows.map(r => ({
      name: r.name || 'Uncategorized',
      value: Number(r.value) || 0,
    }));

    return Response.json({
      totalSales,
      totalOrders,
      totalCustomers,
      revenueAnalytics,
      topCategories,
    });
  } catch (error: any) {
    console.error("Dashboard analytics error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
