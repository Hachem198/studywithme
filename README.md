# StudyWithMe

StudyWithMe est une application de travail à plusieurs. L'admin crée les matières. Chaque compte y garde ses notes, ses fichiers, ses rappels et ses séances, visibles seulement par lui. Le tableau de classe de la matière est public pour tous les comptes connectés.

## Prérequis

Docker, avec Docker Compose.

## Lancer

```bash
cp .env.example .env
docker compose up --build
```

- Application : http://localhost:4200
- Swagger : http://localhost:5000/swagger

Compte admin, lu au démarrage depuis `.env` :

- email : `admin@studywithme.local`
- mot de passe : `admin12345`

## Où sont les exigences Angular

- **@Input / @Output** : `frontend/src/app/shared/entry-card/entry-card.component.ts` reçoit une entrée et émet `delete`. `frontend/src/app/shared/entry-form/entry-form.component.ts` reçoit `subjectId` et `kind`, émet `created`. `frontend/src/app/shared/subject-card/subject-card.component.ts` reçoit un sujet. `frontend/src/app/shared/image-viewer/image-viewer.component.ts` reçoit `src` et `alt`, émet `closed`.
- **Signal d'onglet** : `activeTab` dans `subject-detail.component.ts`.
- **Signal de notifications** : `ToastService` (`frontend/src/app/core/toast.service.ts`).
- **Pipe `timeAgo`** : `frontend/src/app/shared/time-ago.pipe.ts`.
- **Couverture** : l'admin envoie une image (`cover`) en multipart sur `POST` et `PATCH /subjects`.
- **@if / @for** : listes et états vides dans `subject-list.component.html` et `subject-detail.component.html`. Le formulaire d'entrée n'affiche le fichier que si `kind` est `file`, et la date de fin que si `kind` est `session`.
- **Pipe `kindLabel`** : `frontend/src/app/shared/kind-label.pipe.ts`, utilisé par `{{ entry.kind | kindLabel }}`.
- **Services et signals** : `AuthService` (`user`), `SubjectService` (`subjects`), `EntryService` (`entries`). HttpClient reste un Observable ; le service écrit le signal après la réponse.
- **Routing** : `frontend/src/app/app.routes.ts`. `subjects/new` est déclaré avant `subjects/:id`. Édition : `subjects/:id/edit`.
- **Formulaire réactif** : `frontend/src/app/auth/register.component.ts` avec `required`, `email`, `minLength(8)` et le validateur de groupe `passwordsMatch` (`frontend/src/app/auth/passwords-match.ts`).
- **HttpClient CRUD** : `subject.service.ts` et `entry.service.ts`.
- **Gardes** : `frontend/src/app/core/auth.guard.ts` renvoie vers `/login`. `frontend/src/app/core/admin.guard.ts` renvoie un non-admin vers `/subjects`.
- **Intercepteur** : `frontend/src/app/core/auth.interceptor.ts`, enregistré dans `app.config.ts`. Il ajoute `Authorization: Bearer` et, sur un 401, vide la session puis va sur `/login`.
- **Tests** : `frontend/src/app/subjects/subject.service.spec.ts` (HttpClient mocké, signal mis à jour) et `frontend/src/app/shared/entry-card/entry-card.component.spec.ts` (`@Input` affiché, le clic supprimer émet).

## Interface

Thème sombre, barre latérale des matières, onglets sur la fiche, tableau de classe en fil de messages.

![Connexion](docs/ui-login.png)

![Tableau de classe](docs/ui-board.png)

## Swagger

![Interface Swagger](docs/swagger.png)

Le modèle de données est dans [docs/modele.md](docs/modele.md).
