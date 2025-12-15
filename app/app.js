const express = require('express');
const notFoundHandler = require('./middleware/notFound.middleware');
const errorHandler = require('./middleware/errorHandler.middleware');
const morganMiddleware = require('./middleware/morgan.middleware');

const demoRoutes = require('./routes/demo.routes');
const app = express();

// Morgan Middleware
app.use(morganMiddleware);

// Request-Body middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health-check', (req, res) => {
	return res.status(200).json({
		status: 'Success',
		message: 'Healthy',
		data: {
			uptime: process.uptime(),
			message: 'OK',
			timestamp: Date.now(),
			cpuUsage: process.cpuUsage(),
			memoryUsage: process.memoryUsage(),
			pid: process.pid,
			ppid: process.ppid,
			title: process.title,
			version: process.version,
			versions: process.versions,
			arch: process.arch,
			platform: process.platform,
			release: process.release,
			argv: process.argv,
			// env: process.env,
		},
	});
});

// Routes
app.use('/api/demo', demoRoutes);

// 404 Handler Middleware
app.use(notFoundHandler);

// Error Handler Middleware
app.use(errorHandler);

module.exports = app;
