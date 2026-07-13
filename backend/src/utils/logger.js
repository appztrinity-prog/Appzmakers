import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logsDir = path.join(__dirname, '..', '..', 'logs');

if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const formatMessage = (level, message, meta) => {
  const timestamp = new Date().toISOString();
  const metaStr = meta !== undefined
    ? ` ${typeof meta === 'object' ? JSON.stringify(meta) : meta}`
    : '';
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}`;
};

const writeToFile = (filename, line) => {
  const filePath = path.join(logsDir, filename);
  fs.appendFileSync(filePath, `${line}\n`);
};

const logger = {
  info(message, meta) {
    const line = formatMessage('info', message, meta);
    console.log(line);
    writeToFile('app.log', line);
  },

  warn(message, meta) {
    const line = formatMessage('warn', message, meta);
    console.warn(line);
    writeToFile('app.log', line);
  },

  error(message, meta) {
    const line = formatMessage('error', message, meta);
    console.error(line);
    writeToFile('error.log', line);
    writeToFile('app.log', line);
  },

  debug(message, meta) {
    if (env.isDevelopment) {
      const line = formatMessage('debug', message, meta);
      console.debug(line);
    }
  },

  // Morgan stream compatibility
  stream: {
    write(message) {
      logger.info(message.trim());
    },
  },
};

export default logger;
