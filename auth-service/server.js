require('dotenv').config();
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

// Données en mémoire : elles sont perdues au redémarrage du service
const users = [];

// Inscription : on hache avant de stocker
app.post('/register', async (req, res) => {
  const { nom, email, motDePasse, role } = req.body ?? {};
  if (!nom || !email || !motDePasse)
    return res.status(400).json({ message: 'nom, email et motDePasse sont obligatoires.' });

  const hachage = await bcrypt.hash(motDePasse, 10);
  if (users.find(u => u.email === email))
    return res.status(409).json({ message: 'Email déjà utilisé.' });

  users.push({
    id: users.length + 1,
    nom, email, motDePasse: hachage,
    role: role === 'admin' ? 'admin' : 'joueur'
  });
  res.status(201).json({ message: 'Inscrit.' });
});

// Connexion : comparer, puis signer le token
app.post('/login', async (req, res) => {
  const { email, motDePasse } = req.body ?? {};
  if (!email || !motDePasse)
    return res.status(400).json({ message: 'email et motDePasse sont obligatoires.' });

  const user = users.find(u => u.email === email);
  const ok = user && await bcrypt.compare(motDePasse, user.motDePasse);
  // Même message si l'email n'existe pas
  if (!ok) return res.status(401).json({ message: 'Identifiants incorrects.' });

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' });
  res.json({ token });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`auth-service sur le port ${PORT}`));
