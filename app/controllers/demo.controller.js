const sendResponse = require('../lib/apiResponse');
const asyncHandler = require('../lib/asyncHandler');
const { StatusCodes } = require('http-status-codes');
const { InternalServerError, NotFoundError } = require('../lib/errors');
const { createLogger } = require('../lib/logger');
const demoModel = require('../models/demo.model');

const Logger = createLogger('DemoController');
class DemoController {
	regexSearch = (filedName) => {
		return {
			$regex: filedName,
			$options: 'i',
		};
	};

	createDemo = asyncHandler(async (req, res) => {
		Logger.info(`Create Demo Request Received with body: ${JSON.stringify(req.body)}`);

		const { username, email, firstName, lastName, tags, description, lat, lng } = req.body;
		const doc = await demoModel.create({
			username,
			email,
			firstName,
			lastName,
			tags,
			description,
			location: {
				coordinates: [lng, lat],
			},
		});
		if (!doc) {
			throw new InternalServerError('Demo not created');
		}
		sendResponse(res, StatusCodes.CREATED, 'Demo created successfully', doc);
	});

	listDemo = asyncHandler(async (req, res) => {
		Logger.info(`List Demo Request Received with query: ${JSON.stringify(req.query)}`);

		const { firstName, lastName, status } = req.query;

		const filter = {};
		if (firstName) filter.firstName = this.regexSearch(firstName);
		if (lastName) filter.lastName = this.regexSearch(lastName);
		if (status) filter.status = this.regexSearch(status);

		const data = await demoModel.find(filter).exec();
		if (!data.length) {
			throw new NotFoundError(`Data not found`);
		}

		sendResponse(res, StatusCodes.OK, 'Data found successfully', data);
	});

	searchDemo = asyncHandler(async (req, res) => {
		Logger.info(`Search Demo Request Received with query: ${JSON.stringify(req.query)}`);
		const { text, tags, lng, lat, distance } = req.query;

		const query = {};

		if (text) {
			query.$text = { $search: text };
		}

		if (tags) {
			// query.tags = { $all: tags.split(','), $regex: tags.split(',') };
			query.tags = { $all: tags.split(',').map((tag) => new RegExp(tag, 'i')) };
		}

		if (lng && lat) {
			query.location = {
				$near: {
					$geometry: {
						type: 'Point',
						coordinates: [Number(lng), Number(lat)],
					},
					$maxDistance: Number(distance) || 5000,
				},
			};
		}
		console.log(`query: ${JSON.stringify(query)}`);
		// const indexes = await demoModel.collection.getIndexes();
		// console.log(`indexes: ${JSON.stringify(indexes)}`);
		const data = await demoModel.find(query).exec();
		if (!data.length) {
			throw new NotFoundError(`Data not found`);
		}
		sendResponse(res, StatusCodes.OK, 'Data found successfully', data);
	});
}

module.exports = new DemoController();
