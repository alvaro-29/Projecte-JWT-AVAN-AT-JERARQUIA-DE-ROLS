import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

// Crear la instància de connexió a Redis
const redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

redisClient.on('connect', () => {
  console.log('🔗 Connectat correctament a Redis (Rate Limiting)');
});

redisClient.on('error', (err) => {
  console.error('❌ Error de connexió a Redis:', err);
});

export default redisClient;