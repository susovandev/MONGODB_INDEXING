const { StatusCodes } = require('http-status-codes');

const formatJoiError = (error) => {
	return error.details[0].message.replace(/['"]/g, '')
}

const validateRequest =
	(schema, property = 'body') =>
	(req, res, next) => {
		const { error } = schema.validate(req[property], { abortEarly: true });

		if (error) {
			res.status(StatusCodes.BAD_REQUEST).json({
				statusCode: StatusCodes.BAD_REQUEST,
				status: false,
				message: 'Validation error',
				error: formatJoiError(error),
			});
			return;
		}
		next();
	};

module.exports = validateRequest;
