require('dotenv').config();
const express = require('express');
const path = require('path');
const routes = require('./src/routes/invoiceRoutes');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/invoices', routes);
app.listen(process.env.PORT || 3000, () =>
  console.log('Running on http://localhost:' + (process.env.PORT || 3000))
);
