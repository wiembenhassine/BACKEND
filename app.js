const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { mongoUri } = require('./config/dbconnection.json');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
const consultationRoutes = require('./routes/consultation');
app.use('/api/consultations', consultationRoutes);
const searchRoutes = require('./routes/search');
app.use('/api/search', searchRoutes);
const templateRoutes = require('./routes/templates');
app.use('/api/templates', templateRoutes);

app.get('/', (req, res) => {
	res.json({ status: 'ok', service: 'gestion-consultation' });
});

mongoose
	.connect(process.env.MONGO_URI || mongoUri, { autoIndex: true })
	.then(() => {
		app.listen(PORT, () => {
			console.log(`Server listening on port ${PORT}`);
		});
		console.log('Connected to MongoDB');
	})
	.catch((err) => {
		console.error('MongoDB connection error:', err.message);
		process.exit(1);
	});


