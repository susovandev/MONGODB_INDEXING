const { StatusCodes } = require('http-status-codes');
class HttpError extends Error {
	constructor(statusCode, message, details = undefined) {
		super(message);
		this.status = false;
		this.statusCode = statusCode;
		this.details = details;
	}
}

class BadRequestError extends HttpError {
	constructor(message = 'Bad Request', details = undefined) {
		super(StatusCodes.BAD_REQUEST, message, details);
	}
}

class UnauthorizedError extends HttpError {
	constructor(message = 'Unauthorized') {
		super(StatusCodes.UNAUTHORIZED, message);
	}
}

class ForbiddenError extends HttpError {
	constructor(message = 'Forbidden') {
		super(StatusCodes.FORBIDDEN, message);
	}
}
class NotFoundError extends HttpError {
	constructor(message = 'Not Found') {
		super(StatusCodes.NOT_FOUND, message);
	}
}

class ConflictError extends HttpError {
	constructor(message = 'Conflict') {
		super(StatusCodes.CONFLICT, message);
	}
}

class TooManyRequestsError extends HttpError {
	constructor(message = 'Too Many Requests') {
		super(StatusCodes.TOO_MANY_REQUESTS, message);
	}
}

class InternalServerError extends HttpError {
	constructor(message = 'Internal Server Error') {
		super(StatusCodes.INTERNAL_SERVER_ERROR, message);
	}
}

class ServiceUnavailableError extends HttpError {
	constructor(message = 'Service Unavailable') {
		super(StatusCodes.SERVICE_UNAVAILABLE, message);
	}
}

module.exports = {
	HttpError,
	BadRequestError,
	UnauthorizedError,
	ForbiddenError,
	NotFoundError,
	ConflictError,
	TooManyRequestsError,
	InternalServerError,
	ServiceUnavailableError,
};
