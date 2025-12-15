const winston = require('winston');
const env = require('../config/env.config.js');

const levels = {
	error: 0,
	warn: 1,
	info: 2,
	http: 3,
	debug: 4,
};

const level = () => {
	const environment = env.NODE_ENV;
	const isDevelopment = environment === 'development';
	return isDevelopment ? 'debug' : 'warn';
};

const colors = {
	error: 'red',
	warn: 'yellow',
	info: 'green',
	http: 'magenta',
	debug: 'white',
};

winston.addColors(colors);

const format = winston.format.combine(
	winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
	winston.format.colorize({ all: true }),
	winston.format.errors({ stack: true }),
	winston.format.printf((info) => {
		return `${info.timestamp} [${info.service}] ${info.level}: ${info.stack || info.message}`;
	}),
);

const transports = [
	new winston.transports.Console(),
	new winston.transports.File({
		filename: 'logs/error.log',
		level: 'error',
	}),
	new winston.transports.File({ filename: 'logs/all.log' }),
];

const Logger = winston.createLogger({
	level: level(),
	levels,
	format,
	defaultMeta: {
		service: 'mongodb-indexing',
	},
	transports,
});

const createLogger = (module) => Logger.child({ module });

module.exports = { Logger, createLogger };
