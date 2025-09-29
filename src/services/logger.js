const fs = require('fs').promises;
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../../logs');
    // Remove async calls from constructor
  }

  async ensureLogDirectory() {
    try {
      await fs.access(this.logDir);
    } catch (error) {
      await fs.mkdir(this.logDir, { recursive: true });
    }
  }

  getLogFileName() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}.txt`;
  }

  getTimestamp() {
    return new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }) + ' IST';
  }

  async writeLog(level, message, data = null) {
    try {
      await this.ensureLogDirectory(); // Ensure directory exists before writing
      const timestamp = this.getTimestamp();
      const fileName = this.getLogFileName();
      const filePath = path.join(this.logDir, fileName);

      let logEntry = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

      if (data) {
        if (typeof data === 'object') {
          logEntry += ` | Data: ${JSON.stringify(data, null, 2)}`;
        } else {
          logEntry += ` | Data: ${data}`;
        }
      }

      logEntry += '\n';

      await fs.appendFile(filePath, logEntry, 'utf8');
    } catch (error) {
      console.error('Logger error:', error.message);
      console.log(`[${this.getTimestamp()}] [${level.toUpperCase()}] ${message}`, data || '');
    }
  }

  async cleanupOldLogs() {
    try {
      await this.ensureLogDirectory(); // Ensure directory exists before cleanup
      const files = await fs.readdir(this.logDir);
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));

      for (const file of files) {
        if (file.endsWith('.txt')) {
          const filePath = path.join(this.logDir, file);
          const stats = await fs.stat(filePath);

          if (stats.mtime < thirtyDaysAgo) {
            await fs.unlink(filePath);
            logger.info(`Deleted old log file: ${file}`);
          }
        }
      }
    } catch (error) {
      logger.error('Error cleaning up old logs:', error.message);
    }
  }

  info(message, data = null) {
    this.writeLog('info', message, data);
  }

  error(message, data = null) {
    this.writeLog('error', message, data);
  }

  warn(message, data = null) {
    this.writeLog('warn', message, data);
  }

  debug(message, data = null) {
    this.writeLog('debug', message, data);
  }

  success(message, data = null) {
    this.writeLog('success', message, data);
  }
}

const logger = new Logger();
logger.cleanupOldLogs(); // Optionally call this on startup

module.exports = logger;