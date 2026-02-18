const express = require('express');
const { Pool } = require('pg');
const { createClient } = require('redis');

const app = express();
const PORT = 3000;

/* 
  Use environment variables.
  In Docker Compose, service names become hostnames.
*/
const pgPool = new Pool({
  host: process.env.POSTGRES_HOST || 'postgres',
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  database: process.env.POSTGRES_DB || 'postgres',
  port: 5432,
});

const redisClient = createClient({
  url: `redis://${process.env.REDIS_HOST || 'redis'}:6379`,
});

redisClient.on('error', (err) => { 
  console.error('Redis Error:', err);
});

(async () => {
  await redisClient.connect();
  console.log('Connected to Redis');
})();

app.get('/', async (req, res) => {
  try {
    // Redis test
    await redisClient.set('message', 'Hello from Redis');
    const redisMessage = await redisClient.get('message');

    // PostgreSQL test
    const result = await pgPool.query('SELECT NOW()');

    res.json({
      redis: redisMessage,
      postgresTime: result.rows[0].now,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error connecting to services');
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
