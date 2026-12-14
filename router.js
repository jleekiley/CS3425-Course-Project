import express from 'express';
import * as controller from './controller.js';
import { requireCustomer, requireEmployee } from './middleware.js';

const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { title: 'CS3425 Course Project' });
});

// database connection example
router.get('/dbtest', controller.getDatabaseTest);

// login and session use examples
router.get('/login', (req, res) => {
  res.render('login', { title: 'Login' });
});
router.post('/login', controller.postLogin);
router.post('/logout', controller.postLogout);

// url parameter example
router.get('/params/:id', controller.getParameter);

router.get('/register', (req, res) =>
  res.render('register', { title: 'Register' })
);
router.post('/register', controller.postRegister);
router.post('/change-password', requireCustomer, controller.postChangePassword);
router.post(
  '/emp/change-password',
  requireEmployee,
  controller.postEmpChangePassword
);

export default router;
