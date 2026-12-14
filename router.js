import express from 'express';
import * as auth from './controllers/auth.js';
import * as browsing from './controllers/browsing.js';
import * as cart from './controllers/cart.js';
import * as checkout from './controllers/checkout.js';
import * as orders from './controllers/orders.js';
import * as employee from './controllers/employee.js';
import { requireCustomer, requireEmployee } from './middleware.js';

const router = express.Router();

router.get('/', browsing.getIndex);
router.get('/category/:id', browsing.getCategory);

router.get('/cart', requireCustomer, cart.getCart);
router.post('/cart/add', requireCustomer, cart.postCartAdd);
router.post('/cart/update', requireCustomer, cart.postCartUpdate);
router.post('/cart/remove', requireCustomer, cart.postCartRemove);

router.post('/checkout', requireCustomer, checkout.postCheckout);

router.get('/orders', requireCustomer, orders.getOrders);
router.get('/orders/:id', requireCustomer, orders.getOrderDetail);

router.get('/emp', requireEmployee, employee.getEmpHome);
router.post('/emp/update', requireEmployee, employee.postEmpUpdate);
router.get('/emp/history', requireEmployee, employee.getHistory);

// login and session use examples
router.get('/login', (req, res) => {
  res.render('login', { title: 'Login' });
});
router.post('/login', auth.postLogin);
router.post('/logout', auth.postLogout);

router.get('/register', (req, res) =>
  res.render('register', { title: 'Register' })
);
router.post('/register', auth.postRegister);
router.post('/change-password', requireCustomer, auth.postChangePassword);
router.post(
  '/emp/change-password',
  requireEmployee,
  auth.postEmpChangePassword
);

export default router;
