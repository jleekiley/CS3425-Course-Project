import db from './db.js';
import { sha256 } from './middleware.js';

// database connection example
export async function getDatabaseTest(req, res, next) {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM university.users WHERE id = ?',
      [4]
    );

    console.log(rows);
    res.send(`Username: ${rows[0].username}`);
  } catch (error) {
    next(error);
  }
}

// login and session use
export async function postLogin(req, res, next) {
  const { username, password } = req.body;
  const hash = sha256(password);

  try {
    const [custs] = await db.execute(
      'SELECT id, username FROM customer WHERE username = ? and password_hash = ?',
      [username, hash]
    );
    if (custs.length > 0) {
      req.session.user = {
        id: custs[0].id,
        username: custs[0].username,
        role: 'customer',
      };
      return res.redirect('/');
    }

    const [emps] = await db.execute(
      'SELECT id, username, pass_reset FROM employee WHERE username = ? AND password_hash = ?',
      [username, hash]
    );
    if (emps.length > 0) {
      req.session.user = {
        id: emps[0].id,
        username: emps[0].username,
        role: 'employee',
      };
      return res.redirect(emps[0].pass_reset ? '/emp/change-password' : '/emp');
    }

    res.status(401).send('Invalid username or password');
  } catch (err) {
    next(err);
  }
}

export async function postRegister(req, res, next) {
  const { username, password, first_name, last_name, email, address } =
    req.body;
  try {
    await db.execute(
      'INSERT INTO customer (username, password_hash, first_name, last_name, email, address) VALUES (?,?,?,?,?,?)',
      [username, sha256(password), first_name, last_name, email, address]
    );
    res.redirect('/login');
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).send('Username or email already exists');
    next(err);
  }
}

export async function postChangePassword(req, res, next) {
  const { old_password, new_password } = req.body;
  try {
    const [result] = await db.execute(
      'UPDATE customer SET password_hash = ? WHERE id = ? AND password_hash = ?',
      [sha256(new_password), req.session.user.id, sha256(old_password)]
    );
    if (result.affectedRows === 0)
      return res.status(403).send('Old password is incorrect');
    res.send("Password change. <a href='/'>Home</a>");
  } catch (err) {
    next(err);
  }
}

export async function postEmpChangePassword(req, res, next) {
  const { new_password } = req.body;
  try {
    const [result] = await db.execute(
      'UPDATE employee SET password_hash = ?, pass_reset = 0 WHERE id = ? AND pass_reset = 1',
      [sha256(new_password), req.session.user.id]
    );
    if (result.affectedRows === 0)
      return res.status(400).send('Password already reset for this account');
    req.session.destroy(() => res.redirect('/login'));
  } catch (err) {
    next(err);
  }
}

// logout example
export function postLogout(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      next(error);
      return;
    }

    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
}

// parameter route example
export function getParameter(req, res) {
  const parameter = req.params.id;

  console.log(`Your parameter id is: ${parameter}`);
  res.json({ message: 'Hello there!', parameter });
}
