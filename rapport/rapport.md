À réécrire avec tes propres mots avant la soutenance. L'examinateur te demandera de justifier le code en direct.

StudyWithMe tient en trois tables. Les comptes sont dans `users` avec une colonne `role` (`admin` ou `user`) plutôt qu'une deuxième table d'administrateurs : l'inscription crée toujours un utilisateur, et le seul admin est semé au démarrage depuis les variables d'environnement. Personne ne se promeut.

Les notes, fichiers, rappels, séances et messages du tableau de classe sont une seule table `entries`, distingués par `kind`. Les règles de visibilité tiennent dans une requête : les kinds privés ne reviennent qu'à leur auteur, `knowledge` revient à tout le monde connecté. Ça évite cinq CRUD presque identiques.

L'API suit le découpage déjà utilisé en cours : `router` (URL), `controller` (requête), `service` (règles), `repository` (seul fichier qui touche Prisma). Prisma 6 parle à Postgres 16 via `DATABASE_URL`, et les migrations sont dans `backend/prisma/migrations`.

Côté Angular, l'état des écrans est un `signal` dans chaque service (`user`, `subjects`, `entries`). HttpClient renvoie un Observable ; le service s'y abonne une fois et écrit le signal. Le template lit `subjects()`. Pas de store à part.
