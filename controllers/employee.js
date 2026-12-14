import db from '../db.js';

export async function getEmpHome(req, res, next) {
  try {
    const [products] = await db.execute(
      `SELECT p.id, p.name, p.price, p.stock_quantity, p.stock_threshold, p.is_discontinued, c.name AS category_name
      FROM product p
      JOIN category c ON c.id = p.cat_id
      ORDER BY p.name`
    );
    res.render('emp-home', {
      title: 'Employee',
      user: req.session.user,
      products,
    });
  } catch (err) {
    next(err);
  }
}

export async function postEmpUpdate(req, res, next) {
  const p_id = parseInt(req.body.p_id, 10);
  if (!Number.isInteger(p_id))
    return res.status(400).send('Missing product id');

  try {
    const [rows] = await db.execute(
      'SELECT stock_quantity, price FROM product WHERE id = ?',
      [p_id]
    );
    if (rows.length === 0) return res.status(404).send('Product not found');
    const old_stock = rows[0].stock_quantity;
    const old_price = rows[0].price;
    const new_stock = Math.max(
      0,
      parseInt(req.body.stock_quantity, 10) || old_stock
    );
    const new_price = Math.max(
      0,
      parseFloat(req.body.price) || Number(old_price)
    );

    await db.execute(
      'UPDATE product SET stock_quantity = ?, price = ? WHERE id = ?',
      [new_stock, new_price, p_id]
    );
    await db.execute(
      'CALL log_product_update(?, ?, ?, ?, ?, ?, ?, NULL, NULL)',
      [
        p_id,
        'UPDATE',
        old_price,
        new_price,
        old_stock,
        new_stock,
        req.session.user.id,
      ]
    );
    res.redirect('/emp');
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req, res, next) {
  try {
    const [rows] = await db.execute(
      `SELECT h.id, p.name AS product, h.action, h.old_price, h.new_price, h.old_stock, h.new_stock, e.username, h.date
      FROM history h
      JOIN product p ON p.id = h.p_id
      LEFT JOIN employee e ON e.id = h.e_id
      ORDER BY h.id DESC
      LIMIT 50`
    );
    res.render('history', { title: 'History', user: req.session.user, rows });
  } catch (err) {
    next(err);
  }
}
