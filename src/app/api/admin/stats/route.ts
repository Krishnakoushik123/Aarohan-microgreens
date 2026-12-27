import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyAdminApi } from "@/lib/supabase/admin-auth";
import { formatSupabaseError } from "@/lib/supabase/errors";
import { SupabaseConfigError } from "@/lib/supabase/server";

export async function GET() {
  const auth = await verifyAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const supabase = await createAdminClient();

    const [ordersRes, b2bRes, productsRes, enquiriesRes] = await Promise.all([
      supabase
        .from("customer_orders")
        .select("id, order_reference, customer_name, status, total_amount, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("b2b_orders")
        .select("id, order_reference, business_name, status, total_amount, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("varieties")
        .select("id, is_available, stock_quantity")
        .order("name", { ascending: true }),
      supabase
        .from("wholesale_enquiries")
        .select("id, enquiry_reference, business_name, status, created_at")
        .order("created_at", { ascending: false }),
    ]);

    if (ordersRes.error) {
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(ordersRes.error, "Failed to fetch customer orders"),
          details: ordersRes.error.message,
        },
        { status: 500 }
      );
    }
    if (b2bRes.error) {
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(b2bRes.error, "Failed to fetch B2B orders"),
          details: b2bRes.error.message,
        },
        { status: 500 }
      );
    }
    if (productsRes.error) {
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(productsRes.error, "Failed to fetch products"),
          details: productsRes.error.message,
        },
        { status: 500 }
      );
    }
    if (enquiriesRes.error) {
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(
            enquiriesRes.error,
            "Failed to fetch wholesale enquiries"
          ),
          details: enquiriesRes.error.message,
        },
        { status: 500 }
      );
    }

    const orders = ordersRes.data || [];
    const b2bOrders = b2bRes.data || [];
    const products = productsRes.data || [];
    const enquiries = enquiriesRes.data || [];

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === "Pending").length;
    const contactedOrders = orders.filter((o) => o.status === "Contacted").length;
    const confirmedOrders = orders.filter((o) => o.status === "Confirmed").length;
    const completedOrders = orders.filter((o) => o.status === "Completed").length;

    const customerSales = orders
      .filter((o) => o.status === "Confirmed" || o.status === "Completed")
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    const b2bTotal = b2bOrders.length;
    const b2bPending = b2bOrders.filter((o) => o.status === "Pending").length;
    const b2bSales = b2bOrders
      .filter((o) => o.status === "Confirmed" || o.status === "Completed")
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.is_available).length;
    const lowStockProducts = products.filter(
      (p) => p.is_available && (p.stock_quantity || 0) > 0 && (p.stock_quantity || 0) <= 10
    ).length;
    const outOfStockProducts = products.filter(
      (p) => p.is_available && (p.stock_quantity || 0) <= 0
    ).length;

    return NextResponse.json({
      success: true,
      data: {
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          contacted: contactedOrders,
          confirmed: confirmedOrders,
          completed: completedOrders,
          totalSales: customerSales,
          recent: orders.slice(0, 5),
        },
        b2b: {
          total: b2bTotal,
          pending: b2bPending,
          totalSales: b2bSales,
          recent: b2bOrders.slice(0, 5),
        },
        enquiries: {
          total: enquiries.length,
          pending: enquiries.filter((e) => e.status === "Pending").length,
        },
        products: {
          total: totalProducts,
          active: activeProducts,
          lowStock: lowStockProducts,
          outOfStock: outOfStockProducts,
        },
      },
    });
  } catch (error) {
    console.error("Stats error:", error);
    const isConfig = error instanceof SupabaseConfigError;
    return NextResponse.json(
      {
        success: false,
        error: isConfig ? error.message : "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: isConfig ? 503 : 500 }
    );
  }
}
