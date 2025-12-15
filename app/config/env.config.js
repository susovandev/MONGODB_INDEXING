const dotenv = require('dotenv');
dotenv.config({ path: './.env' });

const _env = {
	PORT: process.env.PORT || 3333,
	NODE_ENV: process.env.NODE_ENV || 'development',
	DATABASE_URI: process.env.DATABASE_URI,
};

module.exports = Object.freeze(_env);
