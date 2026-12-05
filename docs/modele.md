# Modèle de données

Une seule table `users`. Le champ `role` vaut `admin` ou `user` (défaut `user`). L'inscription crée toujours un `user`. Le compte admin est créé au démarrage de l'API s'il manque, à partir de `ADMIN_EMAIL`, `ADMIN_NAME` et `ADMIN_PASSWORD`. Personne ne peut changer son propre rôle.

`subjects` est le catalogue des matières (`title`, `description`). Tout utilisateur connecté peut lister et ouvrir une matière. Créer, modifier et supprimer une matière est réservé à l'admin.

`entries` regroupe tout ce qui est attaché à une matière. Le champ `kind` distingue le contenu :

| kind | Contenu | Qui le voit |
| --- | --- | --- |
| `note` | note privée (`title`, `body`) | uniquement l'auteur |
| `file` | PDF ou image (10 Mo max) | uniquement l'auteur |
| `reminder` | rappel daté (`startsAt`) | uniquement l'auteur |
| `session` | séance (`endsAt`, `startsAt` optionnel) | uniquement l'auteur |
| `knowledge` | message du tableau de classe | tout utilisateur connecté |

L'auteur peut modifier et supprimer ses entrées. L'admin peut supprimer n'importe quelle entrée, mais il ne modifie pas le texte des autres. Un fichier se remplace en supprimant l'entrée puis en en téléversant une nouvelle. Les fichiers sont servis sous `/uploads`.

`entries.subject_id` et `entries.author_id` pointent vers `subjects` et `users`, avec suppression en cascade.
