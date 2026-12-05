# Soutenance — script de démo

1. Montrer `docker compose up --build` et les trois services (`db`, `api`, `web`).
2. Ouvrir http://localhost:4200. Cliquer **Inscription**. Créer un étudiant (nom, email, mot de passe, confirmation). Le validateur `passwordsMatch` refuse deux mots de passe différents.
3. Se déconnecter. Se connecter en admin : `admin@studywithme.local` / `admin12345` (valeurs de `.env`).
4. Cliquer **Nouvelle matière**. Titre et description, **Enregistrer**. Ouvrir la matière : l'URL est `/subjects/:id`.
5. Dans **Mes notes**, ajouter une note privée (titre + contenu). Dans **Mes fichiers**, joindre un petit PDF. Montrer aussi un rappel et une séance si le temps le permet.
6. Se déconnecter. Se reconnecter avec l'étudiant. Ouvrir la même matière. Le tableau de classe est vide pour l'instant, et la note de l'admin n'apparaît pas.
7. Dans **Tableau de classe**, publier un partage. Se déconnecter, revenir en admin : le partage est visible, la note privée de l'admin aussi, la note de l'étudiant n'existe pas.
8. Revenir étudiant. Aller sur `/subjects/new` : la garde admin renvoie vers `/subjects`. Le lien **Nouvelle matière** n'est pas affiché.
9. Ouvrir http://localhost:5000/swagger et parcourir `/auth`, `/subjects`, `/entries`, `/health`.
10. Revenir au terminal : `docker compose ps` montre Postgres, l'API et Nginx.
