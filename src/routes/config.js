const express = require('express');
const FTPClient = require('../ftpClient');
const { authenticateToken } = require('../middleware/auth');
const logger = require('../services/logger');

const router = express.Router();

// GET /config/list - List and merge all config files
router.get('/list', authenticateToken, async (req, res) => {
  const ftpClient = new FTPClient();
  
  try {
    // Connect to FTP
    await ftpClient.connect();

    const configDir = `${process.env.FTP_BASE_DIR}/ConfigFiles`;
    
    // List all JSON files
    const files = await ftpClient.listFiles(configDir);
    const jsonFiles = files.filter(file => file.endsWith('.json'));

    if (jsonFiles.length === 0) {
      await ftpClient.disconnect();
      return res.json({
        success: true,
        message: 'No config files found',
        data: []
      });
    }

    // Download and parse each JSON file
    const configs = [];
    for (const FILENAME of jsonFiles) {
      try {
        const filePath = `${configDir}/${FILENAME}`;
        const fileBuffer = await ftpClient.downloadFile(filePath);
        const configData = JSON.parse(fileBuffer.toString());
        
        // Add filename to the config data
        configData.FILENAME = FILENAME;
        
        configs.push(configData);
      } catch (error) {
        logger.error(`Error processing file ${FILENAME}:`, error.message);
        // Continue with other files
      }
    }

    await ftpClient.disconnect();

    res.json({
      success: true,
      message: 'Config files retrieved successfully',
      data: configs
    });

  } catch (error) {
    await ftpClient.disconnect();
    logger.error('Config list error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve config files',
      data: error.message
    });
  }
});

// PUT /config/update - Update FIRMWARE_VERSION for a device
router.put('/update', authenticateToken, async (req, res) => {
  const ftpClient = new FTPClient();
  
  try {
    const { DEVICE_ID, FIRMWARE_VERSION, FILENAME } = req.body;

    if ((!DEVICE_ID && !FILENAME) || !FIRMWARE_VERSION) {
      return res.status(400).json({
        success: false,
        message: 'DEVICE_ID or FILENAME and FIRMWARE_VERSION are required',
        data: null
      });
    }

    // Connect to FTP
    await ftpClient.connect();

    const configDir = `${process.env.FTP_BASE_DIR}/ConfigFiles`;
    const targetFileName = FILENAME;
    const filePath = `${configDir}/${targetFileName}`;

    // Check if device config file exists
    const fileExists = await ftpClient.fileExists(filePath);
    if (!fileExists) {
      await ftpClient.disconnect();
      return res.status(404).json({
        success: false,
        message: `Device config file ${targetFileName} not found`,
        data: null
      });
    }

    // Download existing config
    const fileBuffer = await ftpClient.downloadFile(filePath);
    const configData = JSON.parse(fileBuffer.toString());

    // Update FIRMWARE_VERSION
    configData.FIRMWARE_VERSION = FIRMWARE_VERSION;

    // Upload updated config back to FTP
    const updatedBuffer = Buffer.from(JSON.stringify(configData, null, 2));
    await ftpClient.uploadFile(updatedBuffer, filePath);

    await ftpClient.disconnect();

    res.json({
      success: true,
      message: `Config updated successfully for file ${targetFileName}`,
      data: configData
    });

  } catch (error) {
    await ftpClient.disconnect();
    logger.error('Config update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update config',
      data: error.message
    });
  }
});

// DELETE /config/delete - Delete a specific config file
router.delete('/delete', authenticateToken, async (req, res) => {
  const ftpClient = new FTPClient();
  
  try {
    const { DEVICE_ID, FILENAME } = req.body;

    if (!DEVICE_ID && !FILENAME) {
      return res.status(400).json({
        success: false,
        message: 'DEVICE_ID or FILENAME is required',
        data: null
      });
    }

    // Connect to FTP
    await ftpClient.connect();

    const configDir = `${process.env.FTP_BASE_DIR}/ConfigFiles`;
    const targetFileName = FILENAME;
    const filePath = `${configDir}/${targetFileName}`;

    // Check if device config file exists
    const fileExists = await ftpClient.fileExists(filePath);
    if (!fileExists) {
      await ftpClient.disconnect();
      return res.status(404).json({
        success: false,
        message: `Device config file ${targetFileName} not found`,
        data: null
      });
    }

    // Delete the file
    await ftpClient.deleteFile(filePath);

    await ftpClient.disconnect();

    res.json({
      success: true,
      message: `Config file deleted successfully for file ${targetFileName}`,
      data: {
        DEVICE_ID: DEVICE_ID,
        deleted_file: targetFileName
      }
    });

  } catch (error) {
    await ftpClient.disconnect();
    logger.error('Config delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete config file',
      data: error.message
    });
  }
});

module.exports = router;