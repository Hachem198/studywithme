# Modèle de données

Une seule table `users`. Le champ `role` vaut `admin` ou `user` (défaut `user`). L'inscription crée toujours un `user`. Le compte admin est créé au démarrage de l'API s'il manque, à partir de `ADMIN_EMAIL`, `ADMIN_NAME` et `ADMIN_PASSWORD`. Personne ne peut changer son propre rôle.

`subjects` est le catalogue des matières (`title`, `description`, `cover_path`). `cover_path` est le fichier image de couverture (jpeg, png ou webp, 5 Mo), ou null. Tout utilisateur connecté peut lister et ouvrir une matière. Créer, modifier et supprimer une matière, y compris la couverture, est réservé à l'admin. Remplacer la couverture supprime l'ancien fichier.

`entries` regroupe tout ce qui est attaché à une matière. Le champ `kind` distingue le contenu :

| kind | Contenu | Qui le voit |
| --- | --- | --- |
| `note` | note privée (`title`, `body`) | l'auteur, et les personnes avec qui il l'a partagé |
| `file` | PDF ou image (10 Mo max) | l'auteur, et les personnes avec qui il l'a partagé |
| `reminder` | rappel daté (`startsAt`) | l'auteur, et les personnes avec qui il l'a partagé |
| `session` | séance (`endsAt`, `startsAt` optionnel) | l'auteur, et les personnes avec qui il l'a partagé |
| `knowledge` | message du tableau de classe | tout utilisateur connecté |

L'auteur peut modifier et supprimer ses entrées. L'admin peut supprimer n'importe quelle entrée, mais il ne modifie pas le texte des autres. Un fichier se remplace en supprimant l'entrée puis en en téléversant une nouvelle. Les fichiers sont servis sous `/uploads`.

Un auteur peut partager une entrée privée (`note`, `file`, `reminder`, `session`) avec une personne, plusieurs personnes choisies sur le moment, ou tout le monde. `knowledge` reste public et ne se partage pas. Une entrée a au plus un partage : `entry_shares.scope` vaut `user`, `group` ou `everyone`. Les destinataires nommés sont dans `entry_share_recipients`. `everyone` n'a pas de lignes destinataires, donc un compte créé ensuite le voit aussi. Le partage est un accès à la même entrée, pas une copie. Le retirer enlève l'entrée de l'onglet Partagés des autres. Supprimer l'entrée supprime le partage.

`entries.subject_id` et `entries.author_id` pointent vers `subjects` et `users`, avec suppression en cascade. `entry_shares.entry_id` pointe vers `entries`, et `entry_share_recipients` pointe vers `entry_shares` et `users`, toujours en cascade.
