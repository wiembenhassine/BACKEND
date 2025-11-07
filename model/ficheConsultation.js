const mongoose = require('mongoose');

const ficheSchema = new mongoose.Schema(
	{
		consultationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation', required: true, unique: true },
		histoireMaladie: { type: String },
		examenClinique: { type: String },
		examensDemandes: { type: String },
		recommandations: { type: String },
	},
	{ timestamps: true }
);

ficheSchema.index({ consultationId: 1 });
ficheSchema.index({ histoireMaladie: 'text', examenClinique: 'text', examensDemandes: 'text', recommandations: 'text' });

const FicheConsultation = mongoose.model('FicheConsultation', ficheSchema);

async function getByConsultationId(consultationId) {
	return FicheConsultation.findOne({ consultationId }).lean();
}

async function create(consultationId, data, session = null) {
	if (session) {
		const doc = await FicheConsultation.create([{ consultationId, ...data }], { session });
		return doc[0].toObject();
	}
	const doc = await FicheConsultation.create({ consultationId, ...data });
	return doc.toObject();
}

async function update(consultationId, data) {
	const res = await FicheConsultation.updateOne({ consultationId }, { $set: { ...data } });
	return res.modifiedCount > 0 || res.matchedCount > 0;
}

module.exports = { FicheConsultation, getByConsultationId, create, update };


