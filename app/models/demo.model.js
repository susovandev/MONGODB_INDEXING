const mongoose = require('mongoose');

const demoSchema = new mongoose.Schema(
	{
		username: {
			type: String,
			required: true,
			unique: true, // Single-field + Unique index
		},

		email: {
			type: String,
			required: true,
			unique: true,
		},

		firstName: String,
		lastName: String,

		tags: {
			type: [String],
		},

		description: {
			type: String,
		},

		location: {
			type: {
				type: String,
				enum: ['Point'],
				required: true,
				default: 'Point',
			},
			coordinates: {
				type: [Number],
				required: true,
			},
		},

		status: {
			type: String,
			enum: ['active', 'inactive'],
			default: 'active',
		},
	},
	{ timestamps: true },
);

// Compound index
demoSchema.index({ firstName: 1, lastName: 1 });

// Multikey index
demoSchema.index({ tags: 1 });

// Text index
demoSchema.index({ description: 'text' });

// Geospatial index
demoSchema.index({ location: '2dsphere' });

// Partial index
demoSchema.index({ status: 1 }, { partialFilterExpression: { status: 'active' } });

const demoModel = mongoose.model('Demo', demoSchema);
module.exports = demoModel;
