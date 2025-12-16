const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { apiReference } = require('@scalar/express-api-reference');

// Импортуємо routes
const userRoutes = require('./routes/users');
const roomRoutes = require('./routes/rooms');
const deviceRoutes = require('./routes/devices');
const telemetryRoutes = require('./routes/telemetry');
const snapshotRoutes = require('./routes/snapshots');
const alertRoutes = require('./routes/alerts');

// Middleware
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// --- SCALAR API DOCUMENTATION ---
app.use('/api/reference', apiReference({
  theme: 'kepler',
  spec: { url: '/openapi.json' },
}));

// OpenAPI/Swagger JSON
app.get('/openapi.json', (req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: '🚀 Aquila System API',
      version: '2.0.0',
      description: 'REST API для системи моніторингу кімнат з датчиками та алертами',
      contact: {
        name: 'Aquila Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development Server',
      },
    ],
    paths: {
      '/api/users': {
        get: { summary: 'Отримати всіх користувачів', tags: ['Users'] },
        post: { summary: 'Реєстрація (POST /api/users/register)', tags: ['Users'] },
      },
      '/api/users/register': {
        post: { summary: 'Зареєструвати нового користувача', tags: ['Users'] },
      },
      '/api/users/login': {
        post: { summary: 'Вхід користувача', tags: ['Users'] },
      },
      '/api/users/{id}': {
        get: { summary: 'Отримати користувача по ID', tags: ['Users'] },
        put: { summary: 'Оновити профіль користувача', tags: ['Users'] },
        delete: { summary: 'Видалити користувача', tags: ['Users'] },
      },
      '/api/users/{id}/password': {
        patch: { summary: 'Змінити пароль користувача', tags: ['Users'] },
      },
      '/api/rooms': {
        get: { summary: 'Отримати всі кімнати з пристроями', tags: ['Rooms'] },
        post: { summary: 'Створити нову кімнату', tags: ['Rooms'] },
      },
      '/api/rooms/{id}': {
        get: { summary: 'Отримати кімнату з пристроями', tags: ['Rooms'] },
        put: { summary: 'Оновити кімнату', tags: ['Rooms'] },
        delete: { summary: 'Видалити кімнату', tags: ['Rooms'] },
      },
      '/api/rooms/{roomId}/telemetry': {
        get: { summary: 'Отримати останні вимірювання для кімнати', tags: ['Telemetry'] },
      },
      '/api/devices': {
        get: { summary: 'Отримати всі пристрої', tags: ['Devices'] },
        post: { summary: 'Зареєструвати новий пристрій', tags: ['Devices'] },
      },
      '/api/devices/{id}': {
        get: { summary: 'Отримати пристрій по ID', tags: ['Devices'] },
        put: { summary: 'Оновити пристрій', tags: ['Devices'] },
        delete: { summary: 'Видалити пристрій', tags: ['Devices'] },
      },
      '/api/devices/by-mac/{macAddress}': {
        get: { summary: 'Отримати пристрій по MAC', tags: ['Devices'] },
      },
      '/api/devices/{deviceId}/telemetry': {
        get: { summary: 'Отримати історію вимірювань пристрою', tags: ['Telemetry'] },
      },
      '/api/devices/{deviceId}/alerts': {
        get: { summary: 'Отримати алерти пристрою', tags: ['Alerts'] },
      },
      '/api/telemetry': {
        post: { summary: 'Відправити дані сенсорів (ESP32)', tags: ['Telemetry'] },
      },
      '/api/snapshots': {
        post: { summary: 'Створити снімок', tags: ['Snapshots'] },
      },
      '/api/snapshots/{deviceId}': {
        get: { summary: 'Отримати снімки пристрою', tags: ['Snapshots'] },
      },
      '/api/snapshots/{id}': {
        delete: { summary: 'Видалити снімок', tags: ['Snapshots'] },
      },
      '/api/alerts': {
        get: { summary: 'Отримати всі алерти', tags: ['Alerts'] },
        post: { summary: 'Створити алерт', tags: ['Alerts'] },
      },
      '/api/alerts/unread': {
        get: { summary: 'Отримати непрочитані алерти', tags: ['Alerts'] },
      },
      '/api/alerts/unread/count': {
        get: { summary: 'Отримати кількість непрочитаних алертів', tags: ['Alerts'] },
      },
      '/api/alerts/{id}/read': {
        put: { summary: 'Позначити алерт як прочитаний', tags: ['Alerts'] },
      },
      '/api/alerts/{id}/unread': {
        put: { summary: 'Позначити алерт як непрочитаний', tags: ['Alerts'] },
      },
      '/api/alerts/{id}': {
        delete: { summary: 'Видалити алерт', tags: ['Alerts'] },
      },
    },
  });
});

// --- ROOT ---
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: '🚀 Aquila System API is running',
    version: '2.0.0',
    docs: 'http://localhost:3000/api/reference',
  });
});

// --- API ROUTES ---
app.use('/api/users', userRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/telemetry', telemetryRoutes);
app.use('/api/snapshots', snapshotRoutes);
app.use('/api/alerts', alertRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(errorHandler);

module.exports = app;
