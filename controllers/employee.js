import db from '../db.js';

// GET /emp
export async function getEmpHome(req, res, next) {
  try {
    const [products] = await db.execute(
      `SELECT p.id, p.name, p.price, p.stock_quantity, p.is_discontinued, c.name AS category_name
       FROM product p
       JOIN category c ON c.id = p.cat_id
       ORDER BY p.name`
    );
    const selected =
      products.find((p) => p.id === Number(req.query.p_id)) || null;
    const [history] = selected
      ? await db.execute(
          `SELECT h.id, h.old_price, h.new_price, h.old_stock, h.new_stock,
                  e.username, h.c_id, h.date
           FROM history h
           LEFT JOIN employee e ON e.id = h.e_id
           WHERE h.p_id = ?
           ORDER BY h.id DESC`,
          [selected.id]
        )
      : [[]];

    const flashOk = req.session.flashOk || null;
    delete req.session.flashOk;
    res.render('emp-home', {
      title: 'Employee',
      user: req.session.user,
      products,
      history,
      selected,
      flashOk,
    });
  } catch (err) {
    next(err);
  }
}

// POST /emp/update
export async function postEmpUpdate(req, res, next) {
  const { p_id, stock_quantity, price } = req.body;
  const conn = await db.getConnection();
  try {
    const [rows] = await conn.execute(
      'SELECT name, stock_quantity, price FROM product WHERE id = ?',
      [p_id]
    );
    if (rows.length === 0) return res.status(404).send('Product not found');

    const oldStock = rows[0].stock_quantity;
    const oldPrice = Number(rows[0].price);
    const parsedStock = parseInt(stock_quantity, 10);
    const parsedPrice = parseFloat(price);
    const newStock = Number.isNaN(parsedStock) ? oldStock : Math.max(0, parsedStock);
    const newPrice = Number.isNaN(parsedPrice) ? oldPrice : Math.max(0, parsedPrice);

    await conn.beginTransaction();
    await conn.execute(
      'UPDATE product SET stock_quantity = ?, price = ? WHERE id = ?',
      [newStock, newPrice, p_id]
    );
    await conn.execute(
      'CALL log_product_update(?, ?, ?, ?, ?, ?, ?, NULL, NULL)',
      [p_id, 'UPDATE', oldPrice, newPrice, oldStock, newStock, req.session.user.id]
    );
    await conn.commit();

    req.session.flashOk = `Updated ${rows[0].name}.`;
    res.redirect(`/emp?p_id=${p_id}`);
  } catch (err) {
    await conn.rollback().catch(() => {});
    next(err);
  } finally {
    conn.release();
  }
}
