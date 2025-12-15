const mongoose = require('mongoose');
const env = require('../config/env.config');
const { Logger } = require('../lib/logger');

const connectDB = async () => {
	try {
		const connectionInstance = await mongoose.connect(env.DATABASE_URI);
		Logger.info(`DATABASE CONNECTED SUCCESSFULLY: ${connectionInstance.connection.host}`);
	} catch (err) {
		throw err;
	}
};

module.exports = connectDB;
