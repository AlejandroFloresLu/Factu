import { Router, type IRouter } from "express";
import { db, facturasTable, facturaItemsTable, facturaPagosTable, clientesTable } from "@workspace/db";
import { eq, ilike, or, sql, desc, and, gte, lte } from "drizzle-orm";
import {
  ListFacturasQueryParams,
  CreateFacturaBody,
  GetFacturaParams,
  AnularFacturaParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getNextFacturaNumber(): Promise<string> {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(facturasTable);
  const num = (count + 104).toString().padStart(9, "0");
  return `001-002-${num}`;
}

function formatFactura(f: any, items: any[], pagos: any[]) {
  return {
    ...f,
    subtotal: parseFloat(f.subtotal),
    iva: parseFloat(f.iva),
    total: parseFloat(f.total),
    createdAt: f.createdAt.toISOString(),
    items: items.map(i => ({
      ...i,
      quantity: parseFloat(i.quantity),
      unitPrice: parseFloat(i.unitPrice),
      total: parseFloat(i.total),
    })),
    pagos: pagos.map(p => ({
      ...p,
      amount: parseFloat(p.amount),
    })),
  };
}

router.get("/facturas", async (req, res): Promise<void> => {
  const query = ListFacturasQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { dateFrom, dateTo, status, search, page = 1, limit = 5 } = query.data;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (status && status !== "Todos") {
    conditions.push(eq(facturasTable.status, status));
  }
  if (dateFrom) {
    conditions.push(gte(facturasTable.emissionDate, dateFrom));
  }
  if (dateTo) {
    conditions.push(lte(facturasTable.emissionDate, dateTo));
  }
  if (search) {
    conditions.push(
      or(
        ilike(facturasTable.number, `%${search}%`),
        ilike(facturasTable.clienteName, `%${search}%`),
      )
    );
  }

  const whereClause = conditions.length === 0 ? undefined
    : conditions.length === 1 ? conditions[0]
    : and(...conditions);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(facturasTable)
    .where(whereClause);

  const facturas = await db
    .select()
    .from(facturasTable)
    .where(whereClause)
    .orderBy(desc(facturasTable.createdAt))
    .limit(limit)
    .offset(offset);

  const result = await Promise.all(
    facturas.map(async (f) => {
      const items = await db.select().from(facturaItemsTable).where(eq(facturaItemsTable.facturaId, f.id));
      const pagos = await db.select().from(facturaPagosTable).where(eq(facturaPagosTable.facturaId, f.id));
      return formatFactura(f, items, pagos);
    })
  );

  res.json({ data: result, total: count, page, limit });
});

router.get("/facturas/:id", async (req, res): Promise<void> => {
  const params = GetFacturaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [f] = await db.select().from(facturasTable).where(eq(facturasTable.id, params.data.id));
  if (!f) {
    res.status(404).json({ error: "Factura no encontrada" });
    return;
  }

  const items = await db.select().from(facturaItemsTable).where(eq(facturaItemsTable.facturaId, f.id));
  const pagos = await db.select().from(facturaPagosTable).where(eq(facturaPagosTable.facturaId, f.id));

  res.json(formatFactura(f, items, pagos));
});

router.post("/facturas", async (req, res): Promise<void> => {
  const parsed = CreateFacturaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { type, clienteId, emissionDate, originalInvoiceNumber, items, pagos } = parsed.data;

  const [cliente] = await db.select().from(clientesTable).where(eq(clientesTable.id, clienteId));
  if (!cliente) {
    res.status(400).json({ error: "Cliente no encontrado" });
    return;
  }

  const subtotal = items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  const iva = subtotal * 0.15;
  const total = subtotal + iva;

  const number = await getNextFacturaNumber();
  const today = emissionDate || new Date().toISOString().split("T")[0];

  const [factura] = await db.insert(facturasTable).values({
    number,
    type: type || "FACTURA",
    clienteId,
    clienteName: `${cliente.firstName} ${cliente.lastName}`,
    clienteIdentification: cliente.identification,
    cashierName: "Admin FACTU",
    emissionDate: today,
    status: "APROBADO",
    subtotal: String(subtotal.toFixed(2)),
    iva: String(iva.toFixed(2)),
    total: String(total.toFixed(2)),
    originalInvoiceNumber: originalInvoiceNumber || null,
  }).returning();

  await db.insert(facturaItemsTable).values(
    items.map(item => ({
      facturaId: factura.id,
      productId: item.productId ?? null,
      description: item.description,
      quantity: String(item.quantity),
      unitPrice: String(item.unitPrice),
      total: String((item.quantity * item.unitPrice).toFixed(2)),
    }))
  );

  await db.insert(facturaPagosTable).values(
    pagos.map(p => ({
      facturaId: factura.id,
      method: p.method,
      amount: String(p.amount),
    }))
  );

  // Update cliente lastPurchase
  await db.update(clientesTable)
    .set({ lastPurchase: new Date(), updatedAt: new Date() })
    .where(eq(clientesTable.id, clienteId));

  const insertedItems = await db.select().from(facturaItemsTable).where(eq(facturaItemsTable.facturaId, factura.id));
  const insertedPagos = await db.select().from(facturaPagosTable).where(eq(facturaPagosTable.facturaId, factura.id));

  res.status(201).json(formatFactura(factura, insertedItems, insertedPagos));
});

router.patch("/facturas/:id/anular", async (req, res): Promise<void> => {
  const params = AnularFacturaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [f] = await db.select().from(facturasTable).where(eq(facturasTable.id, params.data.id));
  if (!f) {
    res.status(404).json({ error: "Factura no encontrada" });
    return;
  }

  const [updated] = await db
    .update(facturasTable)
    .set({ status: "ANULADO", updatedAt: new Date() })
    .where(eq(facturasTable.id, params.data.id))
    .returning();

  const items = await db.select().from(facturaItemsTable).where(eq(facturaItemsTable.facturaId, f.id));
  const pagos = await db.select().from(facturaPagosTable).where(eq(facturaPagosTable.facturaId, f.id));

  res.json(formatFactura(updated, items, pagos));
});

export default router;
