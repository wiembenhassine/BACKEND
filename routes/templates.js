const express = require('express');
const router = express.Router();
const { Template } = require('../model/template');

router.get('/', async (req, res) => {
	const { q, type } = req.query;
	const filter = {};
	if (type) filter.type = type;
	try {
		let query = Template.find(filter).sort({ updatedAt: -1 }).limit(100);
		if (q) query = Template.find({ ...filter, $text: { $search: q } }).sort({ score: { $meta: 'textScore' } });
		const items = await query;
		res.json(items);
	} catch (e) {
		res.status(500).json({ message: 'Erreur serveur', error: e.message });
	}
});

router.post('/', async (req, res) => {
	try {
		const tpl = await Template.create(req.body);
		res.status(201).json(tpl);
	} catch (e) {
		res.status(400).json({ message: 'Création échouée', error: e.message });
	}
});

router.put('/:id', async (req, res) => {
	try {
		const r = await Template.updateOne({ _id: req.params.id }, { $set: req.body });
		if (!r.matchedCount && !r.modifiedCount) return res.status(404).json({ message: 'Template introuvable' });
		res.json({ message: 'Mise à jour effectuée' });
	} catch (e) {
		res.status(400).json({ message: 'Mise à jour échouée', error: e.message });
	}
});

router.delete('/:id', async (req, res) => {
	try {
		const r = await Template.deleteOne({ _id: req.params.id });
		if (!r.deletedCount) return res.status(404).json({ message: 'Template introuvable' });
		res.json({ message: 'Suppression effectuée' });
	} catch (e) {
		res.status(400).json({ message: 'Suppression échouée', error: e.message });
	}
});

module.exports = router;


