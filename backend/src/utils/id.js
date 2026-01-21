const { v4: uuidv4 } = require('uuid');

const generateCodeId = () => {
  return uuidv4().replace(/-/g, '').substring(0, 12);
};

const generateRequestId = () => {
  return uuidv4().replace(/-/g, '').substring(0, 16);
};

module.exports = { generateCodeId, generateRequestId };
