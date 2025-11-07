const express = require('express');
const router = express.Router();
const { Consultation } = require('../model/consultation');
const { FicheConsultation } = require('../model/ficheConsultation');

// GET /api/search?q=texte
router.get('/', async (req, res) => {
	const q = req.query.q;
	if (!q) return res.status(400).json({ message: 'Paramètre q requis' });
	try {
		const [byConsult, byFiche] = await Promise.all([
			Consultation.find({ $text: { $search: q } }).select({ score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' } }).limit(50),
			FicheConsultation.find({ $text: { $search: q } }).select({ score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' } }).limit(50),
		]);

		// Merge unique consultation ids
		const idsFromFiche = byFiche.map(f => f.consultationId);
		const mergedIds = [...new Set([...byConsult.map(c => c._id), ...idsFromFiche])];
		const results = await Consultation.find({ _id: { $in: mergedIds } }).sort({ dateConsultation: -1 });
		res.json({ count: results.length, results });
	} catch (e) {
		res.status(500).json({ message: 'Erreur serveur', error: e.message });
	}
});

module.exports = router;


