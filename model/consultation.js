const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema(
	{
		patientId: { type: mongoose.Schema.Types.ObjectId, required: true },
		medecinId: { type: mongoose.Schema.Types.ObjectId, required: true },
		dateConsultation: { type: Date, required: true },
		motif: { type: String },
		diagnostic: { type: String },
		tension: { type: String },
		poids: { type: Number },
		temperature: { type: Number },
	},
	{ timestamps: true }
);

consultationSchema.index({ dateConsultation: -1 });
consultationSchema.index({ motif: 'text', diagnostic: 'text' });

const Consultation = mongoose.model('Consultation', consultationSchema);

async function getAll({ limit = 50, offset = 0 } = {}) {
	return Consultation.find({})
		.sort({ dateConsultation: -1 })
		.skip(Number(offset))
		.limit(Number(limit))
		.lean();
}

async function getById(id) {
	return Consultation.findById(id).lean();
}

async function create(data, session = null) {
	if (session) {
		const doc = await Consultation.create([{ ...data }], { session });
		return doc[0].toObject();
	}
	const doc = await Consultation.create({ ...data });
	return doc.toObject();
}

async function update(id, data) {
	const res = await Consultation.updateOne({ _id: id }, { $set: { ...data } });
	return res.modifiedCount > 0 || res.matchedCount > 0;
}

async function remove(id) {
	const res = await Consultation.deleteOne({ _id: id });
	return res.deletedCount > 0;
}

async function withTransaction(run) {
	// Pour MongoDB standalone (non replica set), on exécute sans transaction
	// Les transactions nécessitent un replica set
	try {
		return await run(null);
	} catch (e) {
		throw e;
	}
}

module.exports = { Consultation, getAll, getById, create, update, remove, withTransaction };


