import crypto from 'node:crypto';

export const sha256 = (pass) =>
  crypto.createHash('sha256').update(pass).digest('hex');

export function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

export function requireCustomer(req, res, next) {
  if (!req.session?.user) return res.redirect('/login'); // guest -> login page
  if (req.session.user.role !== 'customer')
    return res.status(403).send('Customer login required'); // employee -> 403
  next();
}

export function requireEmployee(req, res, next) {
  if (!req.session?.user) return res.redirect('/login'); // guest -> login page
  if (req.session.user.role !== 'employee')
    return res.status(403).send('Employee login required'); // customer -> 403
  next();
}
