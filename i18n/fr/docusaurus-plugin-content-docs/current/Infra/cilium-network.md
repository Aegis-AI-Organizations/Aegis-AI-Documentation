# Network policies

Les network policies visent à réduire le rayon d'impact entre les services Aegis et les pods workers. Les fichiers décrits ici sont une configuration déclarée : ils ne démontrent l'application des règles que sur un cluster où Cilium et ses CRD sont installés et fonctionnent.

## Ce qui est déclaré

- Le chart `aegis-service` émet des objets `CiliumNetworkPolicy`, pas des NetworkPolicy Kubernetes ordinaires.
- La Gateway peut joindre plusieurs services de support, pas seulement Brain.
- PostgreSQL accepte le trafic de la Gateway, de Brain et de Temporal.
- Temporal autorise son trafic interne ainsi que la Gateway, Brain, les quatre workers et KEDA.
- L'accès aux sandboxes utilise des labels de namespace gérés par le Deployer et des labels de pod `aegis-sandbox`. Le Deployer crée aussi des NetworkPolicy Kubernetes ordinaires par scan.
- La policy statique `strict-sandbox-isolation` cible `app: vulnerable-target`, pas tous les workloads sandbox, et ne définit que l'ingress : elle ne fournit pas un confinement complet de l'egress.

## Écarts connus de la configuration déclarée

- La Gateway déclare une configuration MinIO, mais sa liste d'egress inspectée n'inclut pas MinIO.
- Brain déclare une API e-mail HTTPS, mais son egress explicite vers l'extérieur est SMTP sur TCP 587, pas HTTPS sur TCP 443.

## Checklist de revue

- Le default-deny est appliqué lorsque c'est possible.
- Les namespaces de workers ne peuvent pas joindre des services de plateforme sans rapport.
- Les services de base de données n'acceptent que les workloads attendus.
- L'egress DNS est explicitement autorisé lorsque le default-deny egress est activé.
