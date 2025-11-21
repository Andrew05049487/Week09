// 載入環境變數
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// 從 .env 讀 PORT / ALLOWED_ORIGIN
const PORT = process.env.PORT || 3001;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

// CORS 設定
app.use(
  cors({
    origin: ALLOWED_ORIGIN,
  })
);

// 解析 JSON body
app.use(express.json());

// 暫存報名資料
let signups = [];
let nextId = 1;

// POST /api/signup：新增報名
app.post('/api/signup', (req, res) => {
  const body = req.body || {};

  // 你要的欄位
  const requiredFields = ['name', 'email', 'phone'];
  const errors = {};

  // 必填檢查
  requiredFields.forEach((field) => {
    if (!body[field] || String(body[field]).trim() === '') {
      errors[field] = `${field} is required`;
    }
  });

  // 簡單 email 格式檢查
  if (body.email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(body.email)) {
      errors.email = 'Invalid email format';
    }
  }

  // 有錯就回 400
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      ok: false,
      message: 'Validation failed',
      errors,
    });
  }

  const newSignup = {
    id: nextId++,
    name: body.name.trim(),
    email: body.email.trim(),
    phone: body.phone.trim(),
    createdAt: new Date().toISOString(),
  };

  signups.push(newSignup);

  return res.status(201).json({
    ok: true,
    message: 'Signup success',
    data: newSignup,
  });
});

// GET /api/signup：回傳清單
app.get('/api/signup', (req, res) => {
  res.json({
    ok: true,
    total: signups.length,
    data: signups,
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ ok: false, message: 'Route not found' });
});

// 500
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ ok: false, message: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
