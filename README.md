# Projet football : 3 microservices Express + JWT + Docker

| Service | Port | Rôle |
|---|---|---|
| auth-service | 3001 | Inscription, connexion, bcrypt, token JWT |
| equipe-service | 3002 | Équipes et joueurs (CRUD) |
| paiement-service | 3003 | Cotisations des joueurs |

## Lancement

1. Créer un fichier `.env` à la racine :

```
JWT_SECRET=une_longue_chaine_aleatoire
```

2. Démarrer les 3 services :

```bash
docker compose up --build
```

3. Vérifier : `docker compose ps`
4. Arrêter : `docker compose down`

Les données sont en mémoire : elles sont perdues au redémarrage.

## Routes

| Méthode | Route | Accès |
|---|---|---|
| POST | :3001/register | public |
| POST | :3001/login | public |
| GET | :3002/equipes | connecté |
| POST, PUT, DELETE | :3002/equipes | admin |
| GET | :3002/joueurs | connecté |
| POST, PUT, DELETE | :3002/joueurs | admin |
| GET | :3003/paiements/mes-paiements | connecté |
| GET | :3003/paiements | admin |
| POST | :3003/paiements | admin |
| PUT | :3003/paiements/:id/payer | admin |

## Tests

Inscription et connexion :

```bash
curl -X POST localhost:3001/register -H "Content-Type: application/json" -d '{"nom":"Coach","email":"admin@test.ma","motDePasse":"admin123","role":"admin"}'
curl -X POST localhost:3001/register -H "Content-Type: application/json" -d '{"nom":"Ali","email":"ali@test.ma","motDePasse":"ali123","role":"joueur"}'
curl -X POST localhost:3001/login -H "Content-Type: application/json" -d '{"email":"admin@test.ma","motDePasse":"admin123"}'
curl -X POST localhost:3001/login -H "Content-Type: application/json" -d '{"email":"ali@test.ma","motDePasse":"ali123"}'
```

Garder les deux tokens reçus :

```bash
ADMIN=token_admin
JOUEUR=token_joueur
```

CRUD joueurs :

```bash
curl localhost:3002/joueurs
curl -X POST localhost:3002/joueurs -H "Authorization: Bearer $JOUEUR" -H "Content-Type: application/json" -d '{"nom":"Ali"}'
curl -X POST localhost:3002/joueurs -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" -d '{"nom":"Ali","poste":"Gardien"}'
curl -X PUT localhost:3002/joueurs/1 -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" -d '{"poste":"Attaquant"}'
curl localhost:3002/joueurs -H "Authorization: Bearer $JOUEUR"
curl -X DELETE localhost:3002/joueurs/1 -H "Authorization: Bearer $ADMIN"
```

Cotisations (`joueurId` est l'id du compte dans auth-service) :

```bash
curl -X POST localhost:3003/paiements -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" -d '{"joueurId":2,"montant":200,"mois":"janvier"}'
curl -X PUT localhost:3003/paiements/1/payer -H "Authorization: Bearer $ADMIN"
curl localhost:3003/paiements/mes-paiements -H "Authorization: Bearer $JOUEUR"
```
