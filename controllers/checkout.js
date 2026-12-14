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
      return res.redirect(`/orders/${row.order_id}`);
    }
    return res
      .status(409)
      .send(
        `Out of stock: product ${row.oss_product}. Your cart was not changed.`
      );
  } catch (err) {
    if (err.errno === 1644 || err.sqlState === '45000') {
      return res.status(400).send('Your cart is empty');
    }
    next(err);
  }
}
