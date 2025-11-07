const mongoose = require('mongoose');

const ordonnanceSchema = new mongoose.Schema(
	{
		consultationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation', required: true, unique: true },
		contenu: { type: mongoose.Schema.Types.Mixed, default: [] },
		remarques: { type: String },
	},
	{ timestamps: true }
);

const Ordonnance = mongoose.model('Ordonnance', ordonnanceSchema);

async function getByConsultationId(consultationId) {
	return Ordonnance.findOne({ consultationId }).lean();
}

async function create(consultationId, data, session = null) {
	const payload = { consultationId, ...data };
	if (session) {
		const doc = await Ordonnance.create([payload], { session });
		return doc[0].toObject();
	}
	const doc = await Ordonnance.create(payload);
	return doc.toObject();
}

async function update(consultationId, data) {
	const res = await Ordonnance.updateOne({ consultationId }, { $set: { ...data } });
	return res.modifiedCount > 0 || res.matchedCount > 0;
}

module.exports = { Ordonnance, getByConsultationId, create, update };


