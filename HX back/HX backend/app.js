var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');

// 导入数据库连接（使用mysql2）
var pool = require('./config/db');

// 导入路由
var userRouter = require('./routes/user');
var productRouter = require('./routes/product');
var orderRouter = require('./routes/order');
var buyerShowRouter = require('./routes/buyerShow');
var chatRouter = require('./routes/chat');
var addressRouter = require('./routes/address');
var uploadRouter = require('./routes/upload');

var app = express();

// 启用CORS，允许微信小程序访问
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// view engine setup (API项目不需要模板引擎)
// app.set('views', path.join(__dirname, 'views'));
// app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// API路由
app.use('/api/user', userRouter);
app.use('/api/product', productRouter);
app.use('/api/order', orderRouter);
app.use('/api/buyerShow', buyerShowRouter);
app.use('/api/chat', chatRouter);
app.use('/api/address', addressRouter);
app.use('/api/upload', uploadRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // API项目返回JSON格式的错误
  res.status(err.status || 500).json({
    success: false,
    error: err.message || '服务器错误'
  });
});

module.exports = app;