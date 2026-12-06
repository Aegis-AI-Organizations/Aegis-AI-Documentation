# Multi-tenance

Aegis est une plateforme partagée. Les données client sont séparées par `company_id` dans les claims d'authentification, les métadonnées gRPC, les requêtes base de données et les entrées de workflow. Cette page décrit les mécanismes implémentés et les règles que chaque handler doit respecter.

## Propagation de l'identité

1. Un utilisateur s'authentifie via la Gateway.
2. Brain émet un JWT contenant identité, rôle et entreprise.
3. La Gateway transmet le token d'accès à Brain sur les appels gRPC protégés.
4. Brain vérifie l'identité et applique les filtres d'entreprise dans chaque handler avant de lire ou modifier des données.

## Ressources rattachées à un tenant

Ces ressources sont rattachées à une entreprise :

- utilisateurs et invitations ;
- tokens de déploiement et agents enregistrés ;
- scans, vulnérabilités, preuves et rapports ;
- soldes et écritures de facturation ;
- journaux d'audit.

## Isolation des agents

Les tokens de déploiement sont des identifiants liés à une entreprise, au format `ag_` suivi de caractères URL-safe. Le backend ne stocke qu'un hash. Après l'enregistrement, l'agent utilise son propre `agent_secret` ; la rotation ou la révocation du token de déploiement ne déconnecte pas les agents déjà enregistrés.

## Application et limites

- Les handlers filtrent par l'entreprise de l'identité vérifiée. Les exceptions privilégiées dépendent du handler : admin et superadmin peuvent chercher entre entreprises, et certains rôles de support peuvent passer un autre `company_id` pour les agents. Il n'existe pas de système de scopes de type OAuth distinct pour cela.
- Le contrôle de scope de la Gateway n'est qu'un premier filtre ; Brain ajoute ses propres contrôles de rôle, et un refus à ce niveau arrive souvent au client en HTTP 500.
- En SQL et dans les workflows le champ est `company_id` ; dans Neo4j c'est la propriété `companyId`, avec des identifiants rattachés à l'entreprise ou à l'agent.
- Les entrées d'audit enregistrent l'utilisateur, l'entreprise, l'action, la cible et l'adresse IP.

L'isolation dépend de l'application de ces filtres par chaque handler. C'est une règle de développement, pas une garantie fournie par la base de données.
