import db from '../db.js';

// GET /orders
export async function getOrders(req, res, next) {
  try {
    const [orders] = await db.execute(
      `SELECT o_id, date, status, total
       FROM order_info
       WHERE c_id = ?
       ORDER BY o_id DESC`,
      [req.session.user.id]
    );
    const [items] = await db.execute(
      `SELECT oi.o_id, oi.p_id, p.name, oi.quantity, oi.price,
              (oi.quantity * oi.price) AS line_total
       FROM order_items oi
       JOIN product p ON p.id = oi.p_id
       WHERE oi.o_id IN (SELECT o_id FROM order_info WHERE c_id = ?)
       ORDER BY p.name`,
      [req.session.user.id]
    );
    orders.forEach((o) => {
      o.items = items.filter((it) => it.o_id === o.o_id);
    });
    const flashOk = req.session.flashOk || null;
    delete req.session.flashOk;
    res.render('orders', {
      title: 'My Orders',
      user: req.session.user,
      orders,
      flashOk,
    });
  } catch (err) {
    next(err);
  }
}

// GET /orders/:id
export async function getOrderDetail(req, res, next) {
  try {
    const [rows] = await db.execute(
      `SELECT o_id, date, status, total
       FROM order_info
       WHERE o_id = ? AND c_id = ?`,
      [req.params.id, req.session.user.id]
    );
    if (rows.length === 0) return res.status(404).send('Order not found');

    const [items] = await db.execute(
      `SELECT oi.p_id, p.name, oi.quantity, oi.price,
              (oi.quantity * oi.price) AS line_total
       FROM order_items oi
       JOIN product p ON p.id = oi.p_id
       WHERE oi.o_id = ?
       ORDER BY p.name`,
      [req.params.id]
    );
    const flashOk = req.session.flashOk || null;
    delete req.session.flashOk;
    res.render('orders', {
      title: `Order #${rows[0].o_id}`,
      user: req.session.user,
      orders: [{ ...rows[0], items }],
      flashOk,
    });
  } catch (err) {
    next(err);
  }
}
