const ftp = require('basic-ftp');
const logger = require('./services/logger');
require('dotenv').config();

class FTPClient {
  constructor() {
    this.client = new ftp.Client();
    this.client.ftp.verbose = false; // Set to true for debugging
  }

  async connect() {
    try {
      await this.client.access({
        host: process.env.FTP_HOST,
        port: parseInt(process.env.FTP_PORT),
        user: process.env.FTP_USERNAME,
        password: process.env.FTP_PASSWORD,
        secure: false
      });
      logger.info('Connected to FTP server');
      return true;
    } catch (error) {
      logger.error('FTP connection failed:', error.message);
      throw new Error(`FTP connection failed: ${error.message}`);
    }
  }

  async disconnect() {
    try {
      this.client.close();
      logger.info('Disconnected from FTP server');
    } catch (error) {
      logger.error('Error disconnecting from FTP:', error.message);
    }
  }

  async ensureDirectory(dirPath) {
    try {
      await this.client.ensureDir(dirPath);
      return true;
    } catch (error) {
      logger.error(`Error creating directory ${dirPath}:`, error.message);
      throw new Error(`Failed to create directory: ${error.message}`);
    }
  }

  async uploadFile(localBuffer, remotePath) {
    try {
      const stream = require('stream');
      const bufferStream = new stream.PassThrough();
      bufferStream.end(localBuffer);
      
      await this.client.uploadFrom(bufferStream, remotePath);
      return true;
    } catch (error) {
      logger.error(`Error uploading file to ${remotePath}:`, error.message);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  async listDirectories(path) {
    try {
      const list = await this.client.list(path);
      return list.filter(item => item.isDirectory).map(item => item.name);
    } catch (error) {
      logger.error(`Error listing directories in ${path}:`, error.message);
      throw new Error(`Failed to list directories: ${error.message}`);
    }
  }

  async listFiles(path) {
    try {
      const list = await this.client.list(path);
      return list.filter(item => item.isFile).map(item => item.name);
    } catch (error) {
      logger.error(`Error listing files in ${path}:`, error.message);
    }
  }

  async downloadFile(remotePath) {
    try {
      const stream = require('stream');
      const chunks = [];
      const writable = new stream.Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk);
          callback();
        }
      });
      
      await this.client.downloadTo(writable, remotePath);
      return Buffer.concat(chunks);
    } catch (error) {
      logger.error(`Error downloading file ${remotePath}:`, error.message);
      throw new Error(`Failed to download file: ${error.message}`);
    }
  }

  async fileExists(filePath) {
    try {
      const list = await this.client.list(filePath);
      return list.length > 0;
    } catch (error) {
      return false;
    }
  }

  async deleteFile(filePath) {
    try {
      await this.client.remove(filePath);
      return true;
    } catch (error) {
      logger.error(`Error deleting file ${filePath}:`, error.message);
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  async deleteDirectory(dirPath) {
    try {
      await this.client.removeDir(dirPath);
      return true;
    } catch (error) {
      logger.error(`Error deleting directory ${dirPath}:`, error.message);
      throw new Error(`Failed to delete directory: ${error.message}`);
    }
  }

  async directoryExists(dirPath) {
    try {
      await this.client.cd(dirPath);
      await this.client.cd('/'); // Go back to root
      return true;
    } catch (error) {
      // If we can't change to the directory, it doesn't exist
      return false;
    }
  }
}

module.exports = FTPClient;