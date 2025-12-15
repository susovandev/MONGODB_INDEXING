const { HttpError } = require('../lib/errors.js');
const { StatusCodes } = require('http-status-codes');
const { Logger } = require('../lib/logger.js');
const mongoose = require('mongoose');
const errorHandler = (err, req, res, _next) => {
	let status = false;
	let statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
	let message = err.message || 'Internal Server Error';
	let details = undefined;

	if (err instanceof HttpError) {
		statusCode = err.statusCode;
		message = err.message;
		details = err.details;
		status = err.status;
	} else if (err instanceof mongoose.Error.ValidationError) {
		statusCode = StatusCodes.BAD_REQUEST;
		message = err.message || 'Please provide valid values for required fields';
	} else if (err instanceof mongoose.Error.CastError) {
		statusCode = StatusCodes.BAD_REQUEST;
		message = err.message;
	}

	Logger.error(`${req.method} - ${req.originalUrl} - ${statusCode} - ${message}`);

	res.status(statusCode).json({
		error: {
			status,
			statusCode,
			message,
			details,
		},
	});
};

module.exports = errorHandler;
