const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
// 引入 cors 中间件，用于处理跨域请求
const cors = require('cors');

// 路由导入

const usersRouter = require('./routes/users');


const app = express();

// cors
app.use(cors(
  {
    origin: 'http://127.0.0.1:3000' || '*', // 允许来自 http://localhost:3000 的请求
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], // 允许的 HTTP 方法
    credentials: true // 允许携带 cookie 等凭证信息
  }
));

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));


app.use('/users', usersRouter);
// 路由
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/addresses', require('./routes/addresses'));
app.use('/api/banner', require('./routes/banner'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/orders', require('./routes/order'));

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  res.render('404');
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
