const morgan = require('morgan');
const { Logger } = require('../lib/logger.js');
const env = require('../config/env.config');

const stream = {
	write: (message) => Logger.http(message),
};

const skip = () => {
	const environment = env.NODE_ENV;
	return environment !== 'development';
};

const morganMiddleware = morgan(
	':method :url :status :res[content-length] - :response-time ms :remote-addr',
	{ stream, skip },
);

module.exports = morganMiddleware;
