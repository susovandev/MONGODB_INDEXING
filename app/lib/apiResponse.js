class ApiResponse {
	status;
	constructor(statusCode, message = 'OK', data = undefined) {
		this.status = true;
		this.statusCode = statusCode;
		this.message = message;
		this.data = data;
	}
}
const sendResponse = (res, statusCode, message = 'OK', data = undefined) => {
	return res.status(statusCode).json(new ApiResponse(statusCode, message, data));
};

module.exports = sendResponse;
