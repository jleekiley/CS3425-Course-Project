import db from '../db.js';

export async function postCheckout(req, res, next) {
  try {
    const [results] = await db.query(
      `SET @order_id = null; SET @oos = NULL;
      CALL checkout(?, @order_id, @oos);
      SELECT @order_id AS order_id, @oos AS oos_product`,
      [req.session.user.id]
    );
    const row = results[results.length - 1][0];

    if (row.order_id != null) {
      req.session.flashOk = `Thank you! Your order number is ${row.order_id}.`;
      return res.redirect(`/orders/${row.order_id}`);
    }
    const [prows] = await db.execute(
      'SELECT name, stock_quantity FROM product WHERE id = ?',
      [row.oos_product]
    );
    req.session.flashError = prows[0]
      ? `Not enough stock for ${prows[0].name}: only ${prows[0].stock_quantity} left. Please update or remove this item. Nothing was charged and no order was created.`
      : `Out of stock: product ${row.oos_product}. Your cart was not changed.`;
    return res.redirect('/cart');
  } catch (err) {
    if (err.errno === 1644 || err.sqlState === '45000') {
      req.session.flashError = 'Your cart is empty.';
      return res.redirect('/cart');
    }
    next(err);
  }
}
