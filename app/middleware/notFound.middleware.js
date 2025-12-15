const { NotFoundError } = require('../lib/errors');
const notFoundHandler = (req, _res, _next) => {
	_next(new NotFoundError(`Route Not Found - ${req.originalUrl}`));
};

module.exports = notFoundHandler;
