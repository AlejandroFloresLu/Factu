import { Router, type IRouter } from "express";
import { db, facturasTable, clientesTable, productosTable, facturaItemsTable } from "@workspace/db";
import { sql, eq, desc, gte } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const today = new Date().toISOString().split("T")[0];
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString().split("T")[0];

  const [{ totalFacturas }] = await db
    .select({ totalFacturas: sql<number>`count(*)::int` })
    .from(facturasTable)
    .where(eq(facturasTable.status, "APROBADO"));

  const [{ totalClientes }] = await db
    .select({ totalClientes: sql<number>`count(*)::int` })
    .from(clientesTable);

  const [{ totalProductos }] = await db
    .select({ totalProductos: sql<number>`count(*)::int` })
    .from(productosTable);

  const [{ totalRevenue }] = await db
    .select({ totalRevenue: sql<number>`coalesce(sum(total::numeric), 0)` })
    .from(facturasTable)
    .where(eq(facturasTable.status, "APROBADO"));

  const [{ facturasHoy }] = await db
    .select({ facturasHoy: sql<number>`count(*)::int` })
    .from(facturasTable)
    .where(sql`${facturasTable.emissionDate} = ${today} AND ${facturasTable.status} = 'APROBADO'`);

  const [{ revenueHoy }] = await db
    .select({ revenueHoy: sql<number>`coalesce(sum(total::numeric), 0)` })
    .from(facturasTable)
    .where(sql`${facturasTable.emissionDate} = ${today} AND ${facturasTable.status} = 'APROBADO'`);

  const [{ facturasMes }] = await db
    .select({ facturasMes: sql<number>`count(*)::int` })
    .from(facturasTable)
    .where(sql`${facturasTable.emissionDate} >= ${firstOfMonth} AND ${facturasTable.status} = 'APROBADO'`);

  const [{ revenueMes }] = await db
    .select({ revenueMes: sql<number>`coalesce(sum(total::numeric), 0)` })
    .from(facturasTable)
    .where(sql`${facturasTable.emissionDate} >= ${firstOfMonth} AND ${facturasTable.status} = 'APROBADO'`);

  res.json({
    totalFacturas,
    totalClientes,
    totalProductos,
    totalRevenue: parseFloat(String(totalRevenue)),
    facturasHoy,
    facturasMes,
    revenueHoy: parseFloat(String(revenueHoy)),
    revenueMes: parseFloat(String(revenueMes)),
  });
});

router.get("/dashboard/recent-facturas", async (_req, res): Promise<void> => {
  const facturas = await db
    .select()
    .from(facturasTable)
    .orderBy(desc(facturasTable.createdAt))
    .limit(5);

  res.json(facturas.map(f => ({
    ...f,
    subtotal: parseFloat(f.subtotal),
    iva: parseFloat(f.iva),
    total: parseFloat(f.total),
    createdAt: f.createdAt.toISOString(),
    items: [],
    pagos: [],
  })));
});

export default router;
