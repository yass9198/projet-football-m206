require('dotenv').config();
const express = require('express');
const { verifyToken, isAdmin } = require('./middleware');

const app = express();
app.use(express.json());

// Données en mémoire : elles sont perdues au redémarrage du service
const paiements = [];

// Le joueur ne voit que ses paiements : filtre sur l'id du token
app.get('/paiements/mes-paiements', verifyToken, (req, res) =>
  res.json(paiements.filter(p => p.joueurId === req.user.id)));

// L'admin voit tout
app.get('/paiements', verifyToken, isAdmin, (req, res) => res.json(paiements));

// joueurId = l'id du compte dans auth-service (celui qui est dans le token)
app.post('/paiements', verifyToken, isAdmin, (req, res) => {
  const { joueurId, montant, mois } = req.body ?? {};
  if (!Number(joueurId) || !(Number(montant) > 0))
    return res.status(400).json({ message: 'joueurId et montant (positif) sont obligatoires.' });
  const paiement = {
    id: paiements.length + 1,
    joueurId: Number(joueurId),
    montant: Number(montant),
    mois,
    paye: false
  };
  paiements.push(paiement);
  res.status(201).json(paiement);
});

app.put('/paiements/:id/payer', verifyToken, isAdmin, (req, res) => {
  const paiement = paiements.find(p => p.id === Number(req.params.id));
  if (!paiement) return res.status(404).json({ message: 'Paiement introuvable.' });
  paiement.paye = true;
  res.json(paiement);
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`paiement-service sur le port ${PORT}`));
