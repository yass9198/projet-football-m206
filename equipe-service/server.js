require('dotenv').config();
const express = require('express');
const { verifyToken, isAdmin } = require('./middleware');

const app = express();
app.use(express.json());

// Données en mémoire : elles sont perdues au redémarrage du service
const equipes = [];
const joueurs = [];
// Compteurs : un id supprimé n'est jamais réutilisé
let prochainIdEquipe = 1;
let prochainIdJoueur = 1;

const trouver = (liste, id) => liste.find(x => x.id === Number(id));

// ----- Équipes -----
app.get('/equipes', verifyToken, (req, res) => res.json(equipes));

app.post('/equipes', verifyToken, isAdmin, (req, res) => {
  const { nom, ville } = req.body ?? {};
  if (!nom) return res.status(400).json({ message: 'nom est obligatoire.' });
  const equipe = { id: prochainIdEquipe++, nom, ville };
  equipes.push(equipe);
  res.status(201).json(equipe);
});

app.put('/equipes/:id', verifyToken, isAdmin, (req, res) => {
  const equipe = trouver(equipes, req.params.id);
  if (!equipe) return res.status(404).json({ message: 'Équipe introuvable.' });
  const { nom, ville } = req.body ?? {};
  if (nom) equipe.nom = nom;
  if (ville) equipe.ville = ville;
  res.json(equipe);
});

app.delete('/equipes/:id', verifyToken, isAdmin, (req, res) => {
  const equipe = trouver(equipes, req.params.id);
  if (!equipe) return res.status(404).json({ message: 'Équipe introuvable.' });
  equipes.splice(equipes.indexOf(equipe), 1);
  res.json({ message: 'Équipe supprimée.' });
});

// ----- Joueurs -----
app.get('/joueurs', verifyToken, (req, res) => res.json(joueurs));

app.post('/joueurs', verifyToken, isAdmin, (req, res) => {
  const { nom, poste, equipeId } = req.body ?? {};
  if (!nom) return res.status(400).json({ message: 'nom est obligatoire.' });
  const joueur = { id: prochainIdJoueur++, nom, poste, equipeId };
  joueurs.push(joueur);
  res.status(201).json(joueur);
});

app.put('/joueurs/:id', verifyToken, isAdmin, (req, res) => {
  const joueur = trouver(joueurs, req.params.id);
  if (!joueur) return res.status(404).json({ message: 'Joueur introuvable.' });
  const { nom, poste, equipeId } = req.body ?? {};
  if (nom) joueur.nom = nom;
  if (poste) joueur.poste = poste;
  if (equipeId) joueur.equipeId = equipeId;
  res.json(joueur);
});

app.delete('/joueurs/:id', verifyToken, isAdmin, (req, res) => {
  const joueur = trouver(joueurs, req.params.id);
  if (!joueur) return res.status(404).json({ message: 'Joueur introuvable.' });
  joueurs.splice(joueurs.indexOf(joueur), 1);
  res.json({ message: 'Joueur supprimé.' });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`equipe-service sur le port ${PORT}`));
