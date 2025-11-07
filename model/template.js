const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema(
	{
		name: { type: String, required: true },
		type: { type: String, enum: ['consultation', 'ordonnance', 'fiche'], required: true },
		content: { type: mongoose.Schema.Types.Mixed, default: {} },
		labels: { type: [String], default: [] },
	},
	{ timestamps: true }
);

templateSchema.index({ type: 1, name: 1 }, { unique: true });
templateSchema.index({ name: 'text', labels: 'text' });

const Template = mongoose.model('Template', templateSchema);

module.exports = { Template };


