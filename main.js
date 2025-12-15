const app = require('./app/app');
const env = require('./app/config/env.config');
const { Logger } = require('./app/lib/logger');
const connectDB = require('./app/db/db');

const port = env.PORT;
const node_env = env.NODE_ENV;
connectDB()
	.then(() => {
		app.listen(env.PORT, () => {
			Logger.info(`Server running on port ${port} in ${node_env} mode`);
			Logger.info(`Health check:http://localhost:${port}/health-check`);
		});
	})
	.catch((err) => {
		Logger.error(`Unable to connect to database: ${err}`);
		process.exit(1);
	});
