import db from '../db.js';

// GET /cart
export async function getCart(req, res, next) {
  try {
    const [items] = await db.execute(
      `SELECT ci.p_id, p.name, p.price, ci.quantity,
              (p.price * ci.quantity) AS line_total, p.stock_quantity
       FROM cart_item ci
       JOIN product p ON p.id = ci.p_id
       WHERE ci.c_id = ?
       ORDER BY p.name`,
      [req.session.user.id]
    );
    const total = items.reduce((sum, i) => sum + Number(i.line_total), 0);
    const flashError = req.session.flashError || null;
    const flashOk = req.session.flashOk || null;
    delete req.session.flashError;
    delete req.session.flashOk;
    res.render('cart', {
      title: 'Cart',
      user: req.session.user,
      items,
      total: total.toFixed(2),
      flashError,
      flashOk,
    });
  } catch (err) {
    next(err);
  }
}

// POST /cart/add
export async function postCartAdd(req, res, next) {
  const { p_id, quantity } = req.body;
  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  try {
    const [rows] = await db.execute(
      'SELECT id, name FROM product WHERE id = ? AND is_discontinued = 0',
      [p_id]
    );
    if (rows.length === 0) return res.status(404).send('Product not found');

    await db.execute(
      `INSERT INTO cart_item (c_id, p_id, quantity) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + ?`,
      [req.session.user.id, p_id, qty, qty]
    );
    req.session.flashOk = `Added ${qty} \u00d7 ${rows[0].name} to your cart.`;
    res.redirect('/cart');
  } catch (err) {
    next(err);
  }
}

// POST /cart/update
export async function postCartUpdate(req, res, next) {
  const { p_id, quantity } = req.body;
  const qty = parseInt(quantity, 10);
  try {
    if (!Number.isInteger(qty) || qty <= 0) {
      await db.execute('DELETE FROM cart_item WHERE c_id = ? AND p_id = ?', [
        req.session.user.id,
        p_id,
      ]);
      req.session.flashOk = 'The item was removed from your cart.';
    } else {
      await db.execute(
        'UPDATE cart_item SET quantity = ? WHERE c_id = ? AND p_id = ?',
        [qty, req.session.user.id, p_id]
      );
      req.session.flashOk = 'The quantity was updated.';
    }
    res.redirect('/cart');
  } catch (err) {
    next(err);
  }
}

// POST /cart/remove
export async function postCartRemove(req, res, next) {
  try {
    await db.execute('DELETE FROM cart_item WHERE c_id = ? AND p_id = ?', [
      req.session.user.id,
      req.body.p_id,
    ]);
    req.session.flashOk = 'The item was removed from your cart.';
    res.redirect('/cart');
  } catch (err) {
    next(err);
  }
}
