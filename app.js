var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

// 路由导入
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');


// 配置导入
/* // 引入 connect-mongo 库的默认导出，用于创建 MongoDB 会话存储
const MongoStore = require('connect-mongo').default
// 从配置文件中解构出数据库连接所需的主机、端口和数据库名称
const { DBHOST, DBPORT, DBNAME } = require('./config/config') */

// 引入 cors 中间件，用于处理跨域请求
const cors = require('cors');

var app = express();

// cors
app.use(cors(
  {
    origin: 'http://127.0.0.1:3000' || '*', // 允许来自 http://localhost:3000 的请求
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], // 允许的 HTTP 方法
    credentials: true // 允许携带 cookie 等凭证信息
  }
));


/* //设置 session 的中间件
app.use(session({
  name: 'sid',        //设置cookie的name,默认值是:connect.sid
  secret: 'atguigu',  //参与加密的字符串(又称签名)
  saveUninitialized: false,     //是否为每次请求都设置一个cookie用来存储session的id
  resave: true,       //是否在每次请求时重新保存session
  store: new MongoStore({
    mongoUrl: `mongodb://${DBHOST}:${DBPORT}/${DBNAME}`       //数据库的连接配置 
  }),
  cookie: {
    httpOnly: true,         // 开启后前端无法通过 JS 操作 
    maxAge: 1000 * 60 * 60 * 24 * 7     // 这一条 是控制 sessionID 的过期时间的 !!! }
  },
})) */

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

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
