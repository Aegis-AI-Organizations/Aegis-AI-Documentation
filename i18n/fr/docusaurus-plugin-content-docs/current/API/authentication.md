# Authentification

L'API Gateway utilise des JWT courts pour les requêtes utilisateur et un cookie `refresh_token` HTTP-only pour renouveler la session. Le trafic agent utilise un flux séparé avec token de déploiement et secret agent.

## Cycle de session

1. `POST /api/auth/login` valide les identifiants via Brain.
2. La Gateway retourne `access_token`.
3. La Gateway pose le cookie HTTP-only `refresh_token`.
4. Le Dashboard envoie `Authorization: Bearer <access_token>` sur les routes protégées.
5. `POST /api/auth/refresh` émet un nouveau token d'accès à partir du cookie. Le refresh token lui-même n'est **pas** renouvelé et aucun nouveau cookie n'est défini.
   Le cookie dure 7 jours et est HTTP-only. En mode release il est `Secure` avec `SameSite=None` ; sinon il n'est pas `Secure` et utilise `SameSite=Lax`.
6. `POST /api/auth/logout` tente de révoquer le refresh token côté serveur ; les erreurs du backend pendant la révocation sont ignorées.

## Activation initiale

Les utilisateurs invités activent leur compte avec (mot de passe d'au moins 8 caractères, avec majuscule, chiffre et caractère spécial) :

```http
POST /api/auth/setup-password
```

Pour le owner d'une entreprise, la réponse contient aussi `agent_token`, affiché
une seule fois et utilisable pour enregistrer des agents jusqu'à sa rotation ou
révocation. Contrairement au token d'invitation, il n'est pas consommé après un seul
usage. Les collaborateurs invités ne reçoivent pas de token agent.

## Invitations collaborateurs

Les collaborateurs ne sont plus créés avec un mot de passe provisoire. Les owners les invitent avec la route tenant ; les administrateurs peuvent utiliser la route admin :

```http
POST /api/users/invitations
POST /api/admin/users
```

N'envoyez pas le champ hérité `password` : le flux d'invitation ne l'utilise pas.

Brain crée l'utilisateur en `pending_activation`, stocke uniquement le hash du token d'invitation à usage unique, puis envoie l'email d'activation. Le collaborateur utilise ensuite `/api/auth/setup-password` pour définir son mot de passe.

## Rôles

| Rôle             | Portée typique                                               |
| ---------------- | ------------------------------------------------------------ |
| `superadmin`     | Administration globale                                       |
| `admin`          | Administration côté Aegis                                    |
| `billing_aegis`  | Facturation plateforme                                       |
| `technicien`     | Opérations techniques                                        |
| `support`        | Support client                                               |
| `owner`          | Propriétaire d'organisation cliente                          |
| `billing_client` | Hérité ; aucun accès à l'API de facturation, non attribuable |
| `operateur`      | Opérateur technique client                                   |
| `viewer`         | Lecture seule                                                |

## Règles de sécurité

- Garder les access tokens en mémoire côté frontend.
- Le changement d'e-mail ne demande pas le mot de passe actuel : protégez les sessions actives en conséquence.
- Les clients de flux d'événements peuvent passer le JWT dans le paramètre `token` ; cela fonctionne sur toute route JWT mais peut fuiter dans les logs. Préférez l'en-tête `Authorization` ailleurs.
- Les scopes de la Gateway ne constituent pas toute la politique : Brain ajoute des contrôles de rôle et de tenant. Voir les [endpoints](./endpoints.md) pour l'accès effectif.
- Ne jamais exposer les refresh tokens à JavaScript.
- Traiter les tokens de déploiement et secrets agents comme des identifiants machine.
- Révoquer ou faire une rotation du token agent s'il a été copié dans un emplacement non sûr.
