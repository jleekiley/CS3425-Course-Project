import db from '../db.js';
import { sha256 } from '../middleware.js';

export async function getIndex(req, res, next) {
  try {
    const [categories] = await db.execute(
      'SELECT id, name FROM category ORDER BY name'
    );
    const [products] = await db.execute(
      `SELECT p.id, p.name, p.description, p.price, p.stock_quantity, p.image, c.name AS category_name
      FROM product p
      JOIN category c ON c.id = p.cat_id
      WHERE p.is_discontinued = 0
      ORDER BY c.name, p.name`
    );
    const flashOk = req.session.flashOk || null;
    delete req.session.flashOk;
    res.render('index', {
      title: 'Store Home',
      user: req.session.user || null,
      categories,
      products,
      flashOk,
    });
  } catch (err) {
    next(err);
  }
}

export async function getCategory(req, res, next) {
  try {
    const [cats] = await db.execute(
      'SELECT id, name FROM category WHERE id = ?',
      [req.params.id]
    );
    if (cats.length === 0) return res.status(404).send('Category not found');

    const [products] = await db.execute(
      `SELECT id, name, description, price, stock_quantity, image
       FROM product
       WHERE cat_id = ? AND is_discontinued = 0
       ORDER BY name`,
      [req.params.id]
    );
    const flashOk = req.session.flashOk || null;
    delete req.session.flashOk;
    res.render('category', {
      title: cats[0].name,
      user: req.session.user || null,
      category: cats[0],
      flashOk,
      categories: await (async () => {
        const [rows] = await db.execute(
          'SELECT id, name FROM category ORDER BY name'
        );
        return rows;
      })(),
      products,
    });
  } catch (err) {
    next(err);
  }
}
