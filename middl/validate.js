function validateConsultationPayload(req, res, next) {
	const body = req.body || {};
	const errors = [];

	if (req.method === 'POST') {
		if (!body.consultation) {
			errors.push('consultation manquant');
		} else {
			const c = body.consultation;
			if (c.patientId == null || c.patientId === '') {
				errors.push('patientId requis dans consultation');
			}
			if (c.medecinId == null || c.medecinId === '') {
				errors.push('medecinId requis dans consultation');
			}
			if (!c.dateConsultation) {
				errors.push('dateConsultation requise dans consultation');
			}
		}
	}

	// Pour PUT, on accepte consultation, fiche, ordonnance ou templateIds
	if (req.method === 'PUT') {
		// Pas de validation stricte pour PUT, on peut mettre à jour seulement fiche ou ordonnance
	}

	if (errors.length) {
		return res.status(400).json({ message: 'Validation échouée', errors });
	}
	return next();
}

module.exports = { validateConsultationPayload };


