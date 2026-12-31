# AD Management — règles de travail

## Version de test obligatoire
- `app.html` = version en production (utilisée par Adeline et Daniel). `test.html` = version de test.
- Les deux ont le même code. Le mode test s'active tout seul quand la page s'appelle `test*.html` (constante `AD_TEST`).
- Toute modification se fait d'abord dans la version de test (`test.html` + dossier `test/`). Elle n'est recopiée en production qu'après validation explicite d'Adeline, avec `python3 outils/publier.py` (test/ → app/, test.html → app.html).

## Organisation du code (découpé le 21/10/2026)
- La page (`test.html`) ne contient que le HTML et le petit script du bandeau test. Le style est dans `test/style.css`, le code dans `test/js/NN-rubrique.js`, chargés dans l'ordre des numéros (scripts classiques, portée globale partagée : comme l'ancien script unique).
- Fichiers : 01-base (helpers, rôles, données, thème, mode test, sauvegardes, navigation, modales), 02-clients, 03-agenda, 04-stock-fournisseurs, 05-factures-banque-caisse, 06-paiements-relances (`SigMail` + `RelancesCore`), 07-tableau-de-bord-factures (tableau de bord + édition factures), 08-pdf-prospects, 09-devis-catalogue, 10-commandes-clients, 11-signature-envoi, 12-statistiques, 13-grand-livre, 14-metiers, 15-parc-interventions, 16-remise-fiche-client, 17-contrats, 17b-contrat-statistique, 18-pages-reglages-demarrage (renderPage, panneaux, utilisateurs, `bootApp()` en dernier).
- Règle : le code exécuté au chargement d'un fichier ne doit utiliser que ce qui est défini dans ce fichier ou un fichier précédent (le reste ne sert qu'après `bootApp()`). Un nouveau fichier = l'ajouter dans la page à sa place.
- Après chaque modification : `python3 outils/verifier.py test.html` (syntaxe de chaque fichier) puis `python3 outils/versions.py test.html` (met à jour les `?v=` pour que l'iPad ne garde pas l'ancien fichier en cache).
- Découpage vérifié : code recollé identique octet pour octet, mêmes 1 850 noms globaux, 12 pages + 12 panneaux + contrat/courrier/dossier de remise rendus à l'identique.
- En mode test : données dans la table `app_data_test` (copie, bouton « Repartir des vraies données »), clé locale séparée, pas de sauvegardes, pas de relances clients, pas de lien de signature, pas de gestion des utilisateurs, e-mails redirigés vers l'utilisateur connecté.
- Toute nouvelle fonction qui écrit dans une table partagée ou qui contacte un client doit être neutralisée en mode test (`testBloque(...)`).

## Historique des mises en production
- 09/10/2026 : app.html = test.html (profils métier, inscription/connexion, devis sans signature + bouton unique BC, dossier de remise par e-mail, correctifs PDF/Apparence, factures fournisseurs reçues dans Administration avec fichier joint + catégorie, rapprochement bancaire fournisseurs). Contrats et dossiers de remise AD Secure vérifiés identiques (rendu comparé).
- 10/10/2026 : isolation des données entre entreprises sur un même appareil (copie locale par tenant `cleLocale()`, `viderDonnees()` avant tout chargement, `CLOUD_OK` bloque l'envoi tant que les données du tenant connecté n'ont pas été lues). Ne jamais réintroduire de cache commun à tous les comptes.
- 21/10/2026 : correctif centimes seul reporté dans app.html (fMoney à 2 décimales, TTC des factures au centime, step="any" sur les champs décimaux). Le nouvel agenda reste en test, en attente de validation.
- 21/10/2026 : app.html = test.html (nouvel agenda jour/semaine/mois/liste + équipe, vocabulaire par métier `FICHE_DEF`/`FICHE_METIER`). Contrat, courrier de reconduction et dossier de remise AD Secure comparés au rendu : identiques. `RelancesCore` de app.html = shared.js déployé.
- 21/10/2026 : app.html + app/ = version de test (outils/publier.py) : passage au code découpé par rubrique, pipeline et statistiques revus. Contrat, courrier de reconduction et dossier de remise AD Secure comparés : identiques ; seules les pages Pipeline et Statistiques diffèrent de l'ancienne production.
- 24/11/2026 : CGV jointes aux devis mises en production seules (00-cgv.js, 11-signature-envoi.js, 18-pages-reglages-demarrage.js recopiés ; app.html charge 00-cgv.js). Les autres écarts test/app (01-base, 05, 07, 17, style.css : charte beige…) restent en test, non validés.
- 24/11/2026 : app.html + app/ = version de test (outils/publier.py) : charte beige #F3EDE1 validée (seuls écarts restants : couleur beige dans 01, 05, 07, 17, style.css). Test et production identiques.
- 26/11/2026 : app.html + app/ = version de test (outils/publier.py), validé par Adeline sur iPad : fenêtres avec champs non fermées par un tap à côté, synchro des signatures sans réaffichage pendant une saisie (`saisieEnCours()`), session `gp_user` gardée dans localStorage (appli écran d'accueil iPad), fiche « Nouveau produit » ouverte par-dessus devis/facture/BC (`#prod-overlay`, ne jamais repasser par `showModal` depuis un document ouvert). Test et production identiques.
- 26/11/2026 : app.html + app/ = version de test (outils/publier.py), validé par Adeline : thème propre à chaque utilisateur (documents aux couleurs de l'entreprise), pipeline complet (demandes du site, devis depuis un prospect, relances agenda/tableau de bord, historique, origine/motif, appel/WhatsApp, anciens rangés). Devis, facture, contrats pro/particulier et dossier de remise AD Secure comparés : identiques (aussi avec un thème perso). Formulaire du site passé en envoi direct.
- 21/12/2026 : app.html + app/ = version de test (outils/publier.py), validé par Adeline : `facCreance(f)` — une facture encore due compte toujours (grand livre client, reste à encaisser, retards, relances, rapprochement), même antérieure à `TH.compteDepuis`. CA et statistiques inchangés (`facEnCompta`). Test et production identiques.
- 31/12/2026 : validé par Adeline, publié : contrat gestion + étude statistique, option étude statistique, dates avec année, version pro des sociétés VIP, grille tarifaire complétable. Contrats et courrier comparés : identiques hors dates.
- 31/12/2026 : app.html + app/ = version de test (outils/publier.py), validé par Adeline : lien BC → facture (`bcFacture`, `factureId`). Test et production identiques.
- 31/12/2026 : demandé par Adeline, publié directement : contrat « Gestion + statistiques » à 36 mois (17b-contrat-statistique.js seul recopié ; le contrat de maintenance reste à 60 mois). Écart restant test/app : `--sand` dans style.css.
- 31/12/2026 : demandé par Adeline, publié directement : article 18 « Continuité et pérennité du Système » du contrat « Gestion + statistiques », AD Secure uniquement (`isADS(TH)`).
- 31/12/2026 : demandé par Adeline, publié : même article « Continuité et pérennité du Système » en dernier article du contrat de maintenance pro, AD Secure uniquement (17-contrats.js seul recopié). La durée de l'option statistique (07, 17b) reste en test.
- La liste `FOURNISSEURS` est désormais enregistrée avec les données (avant : jamais sauvegardée, reconstituée au chargement depuis COMMANDES/FACFOURN).
- Inscription publique pas encore ouverte : noindex d'inscription.html et bouton « Essai gratuit » de logiciel.html laissés en l'état (CGV/médiateur et passage Supabase Pro à faire d'abord).

## CGV jointes aux devis
- E-mail d'un devis : deux pièces jointes, le devis et un PDF séparé des CGV (`cgvPdfBase64()`, écrit en texte par `ajouterCgvPdf()` avec jsPDF, police Helvetica = Windows-1252). Case « Joindre les CGV » dans la fenêtre d'envoi. La fonction Edge `relances-auto` accepte `piecesJointes` (liste) en plus de `pieceJointe`.
- Le devis porte la mention d'acceptation des CGV. Ses pages CGV (`cgvHTML()`) ne sont ajoutées que dans la copie figée de la signature en ligne (`devisDocHTML(d,false,true)`), pas à l'impression ni dans le PDF du devis. `imprimerCgv()` (Réglages › Entreprise) imprime les CGV seules.
- Texte : `TH.cgvPerso` (Réglages › Entreprise) ; à défaut, pour AD Secure, `CGV_ADS` dans `test/js/00-cgv.js` (repères « # » article, « ## » encadré/annexe, « - » puce). `TH.cgvActif===false` désactive. Mettre à jour `CGV_ADS` + `CGV_ADS_VERSION` à chaque nouvelle version des CGV.

## Supabase
- Projet « AD Secure » (`tcszogqlvqpxrtdirkto`, région UE). Isolation entre entreprises par RLS + trigger `profiles_guard` (pas d'auto-promotion, pas de changement de tenant).
- Le rôle `anon` n'a aucun droit sur les tables ; les pages publiques passent par des fonctions Edge.

## Contrat gestion + étude statistique
- `17b-contrat-statistique.js` : contrat professionnel séparé du contrat de maintenance, bouton « Gestion + statistiques » de la fiche client (métier avec vidéo). Saisies gardées dans `client.contratStat`. Un champ vide sort surligné entre crochets. Aucun prix ni donnée client dans le code (dépôt public).
- 30/12/2026 : ajouté ; en production depuis le 31/12/2026.
- 31/12/2026 (en production) : option « étude statistique » à cocher dans le contrat de maintenance pro (`opts.optStat` → `CONTRAT_ARTICLE_STAT`, PDF et Word) et sur un contrat signé (`x.optionStat`, prix inclus dans `x.prixHT`). Sans l'option, contrat identique à la production.
- 31/12/2026 (en production) : dates avec année dans tous les documents (`fDateA` 31/12/2026, `fDateL` 31 décembre 2026 ; `fDate` réservé à l'écran), version pro proposée aux VIP qui sont des sociétés (`ctrVersionAuto`), grille tarifaire : ajout/suppression de forfait et alerte de trou (`ctrGrilleDefauts`), plus de forfait choisi par défaut quand aucun ne correspond.

## Durée des contrats
- 31/12/2026 (en production, demande d'Adeline) : durée choisie dans les fenêtres « Générer », « Ajouter un contrat signé » (60 mois par défaut) et « Gestion + statistiques » (36 mois par défaut, `contratStat.duree`) : liste 12 à 84 mois ou saisie libre de 6 à 120 (`ctrDureeChamp` / `ctrDureeLire`). Contrat signé : `x.dureeMois` (absent = 60) → `dateFin` et nombre de visites (`ctrNbVisites`). À la durée par défaut, contrats identiques au mot près.
- 31/12/2026 (en test) : durée de l'option étude statistique (`optDureeChamp` / `optDureeLire`, 0 = même durée que le contrat, texte alors inchangé). Contrat signé : `x.optionStat.dureeMois` + `fin` ; `optStatAlertes()` alimente les alertes du tableau de bord 30 jours avant et après la fin (retrait manuel, qui rétablit `x.prixHT`).

## Profils métier
- Registre `METIERS` dans l'appli (sécurité, électricité, plomberie/CVC, bâtiment, services, générique). `TH.metier` = profil choisi ; `TH.metierPerso` = listes personnalisées par l'abonné ; `MP()` = profil effectif ; `appliquerMetier()` recalcule `PARC_TYPES`, `PARC_ICON`, `PARC_CAT_TYPE`, `RI_CHECK` et écrit `TH.systemeLibelle` / `TH.accesMateriel` (lus par les relances).
- AD Secure est forcé sur `securite` (ADS_TH). Ses contrats et dossiers de remise doivent rester identiques au mot près : vérifier par comparaison avant toute mise en production.
- Ajouter un métier = ajouter un objet dans `METIERS` + son id dans `METIER_ORDRE`.
- Vocabulaire par métier : `FICHE_DEF` (valeurs AD Secure, ne pas modifier) + `FICHE_METIER` (surcharges), lu avec `FV(clé)`. `appliquerMetier()` écrit aussi dans TH les libellés lus par les relances (`contratLibelle`, `visiteLibelle`, `contratPrestation`, `contratClauseVisites`, `equipeLibelle`, `visitePrev`) et remplace les catégories du catalogue sécurité par celles du métier.
- Fonction Edge `relances-auto` : code versionné dans `supabase/functions/relances-auto/`. `shared.js` = copie exacte de `SigMail` + `RelancesCore` de `test/js/06-paiements-relances.js` (préfixe `export`). index.ts l'importe via jsDelivr figé sur un commit : après toute modification de `RelancesCore`, régénérer shared.js, committer, puis redéployer index.ts avec le nouveau hash.

## Pipeline et statistiques
- Prospect : `{id:"p"+uid(),name,company,email,phone,amount,temp,stage,date(relance),notes,creeLe,etapeLe,clientId?}`. Tout changement d'étape passe par `pipeChangerEtape()` ; passage en « gagné » → proposition de créer la fiche client (`pipeCreerClient`, lien `clientId` / `prospectId`). Textes saisis toujours échappés (`pipeEsc`).
- Statistiques : CA facturé, clients, marge en HT ; encaissements et graphique mensuel en TTC. Aucun objectif inventé : `getObjectif()` = 0 tant qu'Adeline n'en a pas saisi (bouton « Définir mes objectifs »).

## Thème par utilisateur
- `TH` en mémoire = affichage de l'utilisateur connecté. Couleurs de l'entreprise dans `TH_ENT` (clés `TH_VIS`) : seules elles sont enregistrées dans `TH` (`thAEnregistrer()` dans `getDataObject`), les choix de chacun dans `TH.themesUsers[userId]`. Chargement par `thCharger()` (jamais `TH=mergeTH(...)` directement sur des données).
- Documents et e-mails aux couleurs de l'entreprise : fonctions listées en tête de `18-pages-reglages-demarrage.js`, enveloppées par `avecCouleursEntreprise()`. Toute nouvelle fonction qui produit un document doit y être ajoutée. Aperçus de signature : `SigMail.html(thAEnregistrer(),…)`.
- Admin : bouton « Pour toute l'entreprise » (`thAppliquerEntreprise()`).

## Pipeline : demandes du site, relances, historique
- Formulaire `contact.html` → fonction Edge `demande-contact` (verify_jwt false, code dans `supabase/functions/demande-contact/`, piège `site_web`, 5/IP/jour, e-mail à contact@) → table `demandes_contact` (RLS : lecture par le tenant, aucun droit anon). Envoi direct pour tous depuis le 26/11/2026 (`CONTACT_DIRECT=true`) ; `?test` n'affiche plus qu'un bandeau ; `envoyerMail()` (mailto) gardé en secours.
- L'appli lit la table (`syncDemandesContact`, lecture seule, aussi en test) et crée des prospects « Contact initial » (`demandeId`, origine « Site internet ») ; ids déjà importés dans `TH.demandesImportees`.
- Prospect : + `origine`, `motifPerte`, `historique:[{id,date,type,texte,par}]`, `demandeId`. Gagné/perdu depuis 30 j : rangé (`pipeEstArchive`, bouton « Anciens »).
- Relance ↔ agenda : événement `id:"pr-"+prospectId`, type prospection, `prospectId` (`pipeSyncRelanceEvent`, `pipeSyncToutesRelances` au chargement, `pipeDepuisAgenda` depuis saveEvent/delEvent). Relances dues dans le tableau de bord (Alertes) et `alertCount()`.
- Devis depuis un prospect : `pipeFaireDevis` (crée la fiche client si besoin) ; devis lié `prospectId` ; `pipeApresDevis` = montant HT + étape Proposition.

## Agenda
- Événement : `{id,type,titre,client,clientId,adresse,date,heure,fin,assignes:[userId],notes}` (+ `contratId`, `visiteNum`, `riId` pour les visites). `evFin(e)` = fin ou début + 1 h (anciens événements).
- Équipe : `TH.equipe` [{id,nom,couleur}] recopiée depuis `profiles` par un admin à la connexion (`syncEquipe`) — les utilisateurs simples ne peuvent pas lire `profiles` (RLS).
- Synchro téléphone : `TH.icsTokens` {jeton48hex: {uid,nom,portee:"moi"|"tous"}} ; fonction Edge `agenda-ics` (verify_jwt false, code dans `supabase/functions/agenda-ics/`), `&test=1` lit app_data_test. Fuseau : `TH.fuseau` (défaut America/Martinique).

## Inscription et connexion
- `inscription.html` (publique, noindex tant que non validée) appelle la fonction Edge `inscription` (verify_jwt false) : crée tenant (statut `essai`, `essai_fin` = +14 j, `metier`, `plan` 1-3/4-7/8+), `app_data` initial, profil admin, envoie l'invitation (redirection app.html ou test.html si `?test`) et prévient contact@. Anti-abus : champ piège + 5 inscriptions/IP/jour (`inscriptions_log`).
- Connexion : « Mot de passe oublié », écran de choix du mot de passe à l'arrivée d'un lien invite/recovery (`AUTH_LIEN`), blocage à la fin de l'essai (`essai_fin` dépassée).
- Après validation : promouvoir test.html → app.html, retirer le noindex d'inscription.html et ajouter le bouton « Essai gratuit » sur logiciel.html.
