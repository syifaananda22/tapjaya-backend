import pool from "../config/database";

import type {
  RowDataPacket,
  ResultSetHeader,
} from "mysql2";

// =====================================
// TYPES
// =====================================

export type OrderStatus =
  | "Menunggu"
  | "Diproses"
  | "Siap"
  | "Selesai";

export type OrderFilters = {
  search?: string;
  status?: OrderStatus | "";
  startDate?: string;
  endDate?: string;
};

type OrderRow = RowDataPacket & {
  id: number;
  orderNumber: string;
  date: string;
  time: string;
  customerName: string;
  tableNumber: string | null;
  orderType: "Dine-in" | "Takeaway";
  status: OrderStatus;
  customerNote: string | null;
  adminNote: string | null;
  total: number;
  menu: string | null;
  image: string | null;
};

type OrderItemRow = RowDataPacket & {
  id: number;
  productId: number | null;
  name: string;
  image: string | null;
  quantity: number;
  price: number;
  subtotal: number;
};

// =====================================
// HELPER
// =====================================

function normalizeIdentifier(
  identifier: string
) {
  return identifier
    .trim()
    .replace(/^#/, "")
    .trim();
}

function mapOrder(row: OrderRow) {
  return {
    ...row,
    id: Number(row.id),
    total: Number(row.total),
  };
}

// =====================================
// GET ALL ORDERS
// OPTIMIZED FOR TIDB CLOUD
// =====================================

export async function getOrders(
  filters: OrderFilters = {}
) {
  const conditions: string[] = [];
  const params: string[] = [];

  // Filter pencarian.
  if (filters.search?.trim()) {
    const keyword =
      `%${filters.search.trim()}%`;

    conditions.push(`
      (
        o.order_number LIKE ?
        OR o.customer_name LIKE ?
        OR EXISTS (
          SELECT 1
          FROM order_items search_item
          WHERE search_item.order_id = o.id
            AND search_item.product_name LIKE ?
        )
      )
    `);

    params.push(
      keyword,
      keyword,
      keyword
    );
  }

  // Filter status.
  if (filters.status) {
    conditions.push("o.status = ?");
    params.push(filters.status);
  }

  // Filter tanggal mulai.
  if (filters.startDate) {
    conditions.push(
      "o.ordered_at >= ?"
    );

    params.push(
      `${filters.startDate} 00:00:00`
    );
  }

  // Filter tanggal akhir.
  if (filters.endDate) {
    conditions.push(
      "o.ordered_at < DATE_ADD(?, INTERVAL 1 DAY)"
    );

    params.push(filters.endDate);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const startedAt = Date.now();

  // Mengambil item pertama dari setiap pesanan
  // menggunakan GROUP BY dan LEFT JOIN.

  const [rows] =
    await pool.execute<OrderRow[]>(
      `
        SELECT
          o.id,
          o.order_number AS orderNumber,

          DATE_FORMAT(
            o.ordered_at,
            '%Y-%m-%d'
          ) AS date,

          DATE_FORMAT(
            o.ordered_at,
            '%H:%i'
          ) AS time,

          o.customer_name AS customerName,
          o.table_number AS tableNumber,
          o.order_type AS orderType,
          o.status,
          o.customer_note AS customerNote,
          o.admin_note AS adminNote,
          o.total,

          first_item.product_name AS menu,
          first_item.product_image AS image

        FROM orders o

        LEFT JOIN (
          SELECT
            order_id,
            MIN(id) AS first_item_id

          FROM order_items

          GROUP BY order_id
        ) first_order_item

          ON first_order_item.order_id = o.id

        LEFT JOIN order_items first_item

          ON first_item.id =
             first_order_item.first_item_id

        ${whereClause}

        ORDER BY
          o.ordered_at ASC,
          o.id ASC
      `,
      params
    );

  console.log(
    `[ORDERS] ${rows.length} pesanan berhasil dimuat dalam ${Date.now() - startedAt} ms`
  );

  return rows.map(mapOrder);
}

// =====================================
// GET ORDER DETAIL
// =====================================

export async function getOrderByIdentifier(
  identifier: string
) {
  const normalized =
    normalizeIdentifier(identifier);

  if (!normalized) {
    return null;
  }

  const [rows] =
    await pool.execute<OrderRow[]>(
      `
        SELECT
          o.id,
          o.order_number AS orderNumber,

          DATE_FORMAT(
            o.ordered_at,
            '%Y-%m-%d'
          ) AS date,

          DATE_FORMAT(
            o.ordered_at,
            '%H:%i'
          ) AS time,

          o.customer_name AS customerName,
          o.table_number AS tableNumber,
          o.order_type AS orderType,
          o.status,
          o.customer_note AS customerNote,
          o.admin_note AS adminNote,
          o.total,

          NULL AS menu,
          NULL AS image

        FROM orders o

        WHERE o.order_number = ?
           OR CAST(o.id AS CHAR) = ?

        ORDER BY
          (o.order_number = ?) DESC,
          o.id ASC

        LIMIT 1
      `,
      [
        normalized,
        normalized,
        normalized,
      ]
    );

  if (rows.length === 0) {
    return null;
  }

  const order = rows[0];

  const [items] =
    await pool.execute<OrderItemRow[]>(
      `
        SELECT
          id,
          product_id AS productId,
          product_name AS name,
          product_image AS image,
          quantity,
          unit_price AS price,
          subtotal

        FROM order_items

        WHERE order_id = ?

        ORDER BY id ASC
      `,
      [order.id]
    );

  // Nama menu dan gambar diambil dari
  // item pertama yang sudah tersedia.
  const firstItem = items[0];

  return {
    ...mapOrder(order),

    menu: firstItem?.name ?? null,
    image: firstItem?.image ?? null,

    items: items.map((item) => ({
      ...item,

      id: Number(item.id),

      productId:
        item.productId === null
          ? null
          : Number(item.productId),

      quantity: Number(item.quantity),
      price: Number(item.price),
      subtotal: Number(item.subtotal),
    })),
  };
}

// =====================================
// UPDATE ORDER STATUS BY ID
// =====================================

export async function updateOrderStatusById(
  id: number,
  status: OrderStatus,
  adminNote?: string
) {
  const [result] =
    await pool.execute<ResultSetHeader>(
      `
        UPDATE orders

        SET
          status = ?,

          admin_note = COALESCE(
            ?,
            admin_note
          )

        WHERE id = ?
      `,
      [
        status,
        adminNote?.trim() || null,
        id,
      ]
    );

  return result.affectedRows > 0;
}

// =====================================
// UPDATE ORDER STATUS BY IDENTIFIER
// =====================================

export async function updateOrderStatus(
  identifier: string,
  status: OrderStatus,
  adminNote?: string
) {
  const existing =
    await getOrderByIdentifier(identifier);

  if (!existing) {
    return false;
  }

  return updateOrderStatusById(
    existing.id,
    status,
    adminNote
  );
}