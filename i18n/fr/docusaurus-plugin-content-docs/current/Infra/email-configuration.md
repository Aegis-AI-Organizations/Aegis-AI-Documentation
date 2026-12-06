# Configuration du service e-mail et du routage

Cette page décrit comment Brain envoie les e-mails (invitations et messages d'activation) et comment le routage entrant peut être géré. Les noms de fournisseurs, quotas et le routage Cloudflare sont des **exemples gérés par l'opérateur** : le dépôt n'établit pas quel fournisseur, quels alias ou quelles boîtes sont actuellement actifs.

---

## 1. Comment Brain choisit un transport

Au démarrage, la fabrique d'e-mail choisit un transport dans cet ordre :

1. Si `AEGIS_EMAIL_API_KEY` est défini, elle utilise l'**API e-mail HTTP** (`AEGIS_EMAIL_API_URL`), quel que soit l'environnement.
2. Sinon, si l'environnement est `production`, elle **lève une erreur**.
3. Sinon elle bascule sur **SMTP** (Mailpit en développement local).

| Variable                                                   | Description                                                                                              |
| :--------------------------------------------------------- | :------------------------------------------------------------------------------------------------------- |
| `AEGIS_EMAIL_API_KEY`                                      | Clé d'API du fournisseur e-mail HTTP ; sa présence sélectionne le transport HTTP                         |
| `AEGIS_EMAIL_API_URL`                                      | Endpoint de l'API e-mail HTTP                                                                            |
| `FRONTEND_BASE_URL`                                        | URL de base utilisée pour construire les liens d'activation                                              |
| `ONBOARDING_EMAIL_ENABLED`                                 | Active les e-mails d'onboarding ; la valeur par défaut du code est `false`, définissez-la explicitement  |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD` | Connexion SMTP de repli                                                                                  |
| `SMTP_USE_TLS`                                             | À `true`, la connexion utilise `SMTP_SSL` (TLS implicite), **pas** STARTTLS                              |
| `SMTP_FROM_EMAIL`                                          | Présent dans la configuration et les manifests, mais la fabrique inspectée ne le transmet pas au service |

L'expéditeur effectif est la valeur par défaut du service, `Aegis AI Team <team@aegis-ai.fr>`. Modifier `SMTP_FROM_EMAIL` ne le change pas. Le port 587 avec STARTTLS n'est pas ce que fait `SMTP_USE_TLS=true`.

### Modifier les paramètres d'envoi

1. Mettez à jour les valeurs dans le fichier d'environnement `Aegis-AI-Infra` ou le secret Kubernetes qui alimente `brain-mvp`.
2. Redémarrez le déploiement :
   ```bash
   kubectl rollout restart deployment/brain-mvp -n aegis-system
   ```

Ne relancez pas `./scripts/setup-env.sh mvp` uniquement pour changer des identifiants e-mail. Ce script est un bootstrap large et mutant : il régénère aussi les certificats, installe des contrôleurs, modifie l'état de synchronisation, exécute des étapes de schéma et de base et recrée le Job de seed.

### Écart de configuration connu

L'API e-mail HTTP utilise HTTPS (TCP 443), mais la règle d'egress explicite de Brain vers l'extérieur dans la network policy ne liste que SMTP sur TCP 587. Vérifiez l'egress effectif avant de vous appuyer sur le fournisseur HTTP dans le cluster.

---

## 2. Courrier entrant (exemple Cloudflare Email Routing)

Le courrier entrant peut être redirigé par Cloudflare Email Routing sans serveur de messagerie. Son activation, ainsi que les alias et boîtes de destination, se configurent dans Cloudflare et ne sont pas vérifiables depuis le dépôt.

Pour changer une destination, vérifiez la nouvelle adresse dans la page **Email Routing** de la zone, puis modifiez la route et enregistrez.

---

## 3. Quotas et changement de fournisseur

Les quotas, la rétention et les limites de routage évoluent et relèvent de la documentation actuelle du fournisseur. Ne vous fiez pas à des chiffres copiés ici.

Pour changer de fournisseur, ajoutez d'abord les enregistrements SPF et DKIM du nouveau fournisseur, mettez à jour les identifiants, vérifiez que la livraison fonctionne, et seulement ensuite retirez les anciens enregistrements DNS. Les supprimer d'abord peut interrompre la livraison. Aucune durée n'est garantie pour cette opération.
