import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const facturasTable = pgTable("facturas", {
  id: serial("id").primaryKey(),
  number: text("number").notNull().unique(),
  type: text("type").notNull().default("FACTURA"),
  clienteId: integer("cliente_id").notNull(),
  clienteName: text("cliente_name").notNull(),
  clienteIdentification: text("cliente_identification").notNull(),
  cashierName: text("cashier_name").notNull(),
  emissionDate: text("emission_date").notNull(),
  status: text("status").notNull().default("APROBADO"),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  iva: numeric("iva", { precision: 10, scale: 2 }).notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  originalInvoiceNumber: text("original_invoice_number"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const facturaItemsTable = pgTable("factura_items", {
  id: serial("id").primaryKey(),
  facturaId: integer("factura_id").notNull(),
  productId: integer("product_id"),
  description: text("description").notNull(),
  quantity: numeric("quantity", { precision: 10, scale: 2 }).notNull(),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
});

export const facturaPagosTable = pgTable("factura_pagos", {
  id: serial("id").primaryKey(),
  facturaId: integer("factura_id").notNull(),
  method: text("method").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
});

export const insertFacturaSchema = createInsertSchema(facturasTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFacturaItemSchema = createInsertSchema(facturaItemsTable).omit({ id: true });
export const insertFacturaPagoSchema = createInsertSchema(facturaPagosTable).omit({ id: true });

export type InsertFactura = z.infer<typeof insertFacturaSchema>;
export type Factura = typeof facturasTable.$inferSelect;
export type FacturaItem = typeof facturaItemsTable.$inferSelect;
export type FacturaPago = typeof facturaPagosTable.$inferSelect;
