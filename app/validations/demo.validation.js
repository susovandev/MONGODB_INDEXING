const Joi = require('joi');

const createDemoValidationSchema = Joi.object().keys({
	username: Joi.string().min(3).max(50).required(),
	email: Joi.string().email().required(),
	firstName: Joi.string().min(3).max(50).required(),
	lastName: Joi.string().min(3).max(50).required(),
	tags: Joi.array().items(Joi.string().min(3).max(50)).min(1).required(),
	description: Joi.string().min(10).max(255).required(),
	lat: Joi.number().min(-90).max(90).required(),
	lng: Joi.number().min(-180).max(180).required(),
});

module.exports = { createDemoValidationSchema };
