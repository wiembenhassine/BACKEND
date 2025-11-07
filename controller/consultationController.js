const { Consultation, getAll: getAllConsultations, getById: getConsultationById, create: createConsultation, update: updateConsultation, remove: removeConsultation, withTransaction } = require('../model/consultation');
const { getByConsultationId: getFicheByConsultationId, create: createFiche, update: updateFiche } = require('../model/ficheConsultation');
const { getByConsultationId: getOrdonnanceByConsultationId, create: createOrdonnance, update: updateOrdonnance } = require('../model/ordonnance');
const { Template } = require('../model/template');

async function list(req, res) {
	try {
        const { limit, offset } = req.query;
        const rows = await getAllConsultations({ limit, offset });
		// Convertir en objets JSON propres
		const result = JSON.parse(JSON.stringify(rows));
		res.json(result);
	} catch (e) {
		res.status(500).json({ message: 'Erreur serveur', error: e.message });
	}
}

async function get(req, res) {
	try {
        const id = req.params.id;
        const c = await getConsultationById(id);
		if (!c) return res.status(404).json({ message: 'Consultation introuvable' });

        const [fiche, ordonnance] = await Promise.all([
            getFicheByConsultationId(id),
            getOrdonnanceByConsultationId(id),
        ]);

		// Convertir en objet JSON propre (sans métadonnées Mongoose)
		const result = JSON.parse(JSON.stringify(c));
		result.fiche = fiche || null;
		result.ordonnance = ordonnance || null;
		
		res.json(result);
	} catch (e) {
		res.status(500).json({ message: 'Erreur serveur', error: e.message });
	}
}

async function create(req, res) {
    const { consultation, fiche, ordonnance, ficheTemplateId, ordonnanceTemplateId } = req.body || {};
	if (!consultation || !consultation.patientId || !consultation.medecinId || !consultation.dateConsultation) {
		return res.status(400).json({ message: 'Champs consultation requis: patientId, medecinId, dateConsultation' });
	}

	try {
        const created = await withTransaction(async (session) => {
            const c = await createConsultation(consultation, session);
            let fPayload = fiche || null;
            let oPayload = ordonnance || null;
            if (!fPayload && ficheTemplateId) {
                const t = await Template.findById(ficheTemplateId).lean();
                if (t && t.type === 'fiche') fPayload = t.content;
            }
            if (!oPayload && ordonnanceTemplateId) {
                const t = await Template.findById(ordonnanceTemplateId).lean();
                if (t && t.type === 'ordonnance') oPayload = t.content;
            }
            let f = null;
            let o = null;
            const consultationId = c._id || c.id;
            if (fPayload) f = await createFiche(consultationId, fPayload, session);
            if (oPayload) o = await createOrdonnance(consultationId, oPayload, session);
            return { consultation: c, fiche: f, ordonnance: o };
        });
		// Convertir en objet JSON propre
		const result = JSON.parse(JSON.stringify(created));
		res.status(201).json(result);
	} catch (e) {
		res.status(500).json({ message: 'Erreur serveur', error: e.message });
	}
}

async function update(req, res) {
    const id = req.params.id;
    const { consultation, fiche, ordonnance } = req.body || {};
	try {
        const exists = await getConsultationById(id);
		if (!exists) return res.status(404).json({ message: 'Consultation introuvable' });

        await withTransaction(async (session) => {
            if (consultation) await updateConsultation(id, consultation);
            if (fiche) {
                const has = await getFicheByConsultationId(id);
                if (has) await updateFiche(id, fiche);
                else await createFiche(id, fiche);
            }
            if (ordonnance) {
                const has = await getOrdonnanceByConsultationId(id);
                if (has) await updateOrdonnance(id, ordonnance);
                else await createOrdonnance(id, ordonnance);
            }
        });

		res.json({ message: 'Mise à jour effectuée' });
	} catch (e) {
		res.status(500).json({ message: 'Erreur serveur', error: e.message });
	}
}

async function remove(req, res) {
	try {
        const ok = await removeConsultation(req.params.id);
		if (!ok) return res.status(404).json({ message: 'Consultation introuvable' });
		res.json({ message: 'Suppression effectuée' });
	} catch (e) {
		res.status(500).json({ message: 'Erreur serveur', error: e.message });
	}
}

module.exports = { list, get, create, update, remove };


