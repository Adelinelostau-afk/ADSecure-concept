// ── Contrat de gestion de vidéosurveillance avec étude statistique (clients professionnels) ──────────────
// Document séparé du contrat de maintenance (17-contrats.js), qui n'est pas modifié.
// Les valeurs saisies sont gardées sur la fiche client : c.contratStat. Un champ vide sort en « [à compléter] » surligné.
const CSTAT_TXT=["num","debut","site","prixGestion","prixStat","tauxHoraire","deplacement","nbCameras","depannages","representant","qualite","autorisation","autoDebut","autoFin","conservation","enregistreur","methode","contactDonnees","assureur","police","cameras"];
const CSTAT_DUREE=36; // durée proposée par défaut (mois)
const CSTAT_METHODES=["Comptage intégré aux caméras existantes","Capteurs de comptage dédiés"];
function cstatAttr(s){ return ctrEsc(s).replace(/"/g,"&quot;"); }
function cstatVal(v,quoi){ const t=String(v==null?"":v).trim(); return t||`[${quoi||"à compléter"}]`; }
function cstatNb(v){ const t=String(v==null?"":v).trim().replace(",","."); return t!==""&&!isNaN(Number(t))&&Number(t)>=0?Number(t):null; }
function cstatPrix(v){ const n=cstatNb(v); return n===null?"[montant] €":ctrEur(n); }
function cstatDate(v){ return v?new Date(v+"T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"}):"[date]"; }

function cstatDonnees(c){
  const s=c.contratStat||{};
  return {
    num:"",debut:"",duree:CSTAT_DUREE,site:c.adresse||"",prixGestion:"",prixStat:"",tauxHoraire:"",deplacement:"",
    nbCameras:c.nbCameras||"",depannages:"",
    representant:(TH.contratRepresentant||"").trim(),qualite:(TH.contratQualite||"").trim(),
    autorisation:"",autoDebut:"",autoFin:"",conservation:"",enregistreur:"",methode:"",contactDonnees:"",assureur:"",police:"",cameras:"",
    ...s,
  };
}
// Une ligne par caméra : « emplacement ; marque et modèle ; oui/non »
function cstatCameras(d){
  const lignes=String(d.cameras||"").split("\n").map(l=>l.trim()).filter(Boolean).map(l=>l.split(";").map(x=>x.trim()));
  const n=Math.min(200,Math.max(lignes.length,cstatNb(d.nbCameras)||0));
  return Array.from({length:n},(_,i)=>{const l=lignes[i]||[];return [String(i+1),l[0]||"",l[1]||"",l[2]||""];});
}

function modalContratStat(clientId){
  const c=CLIENTS.find(x=>x.id===clientId); if(!c) return;
  const d=cstatDonnees(c);
  const champ=(id,label,opt={})=>`<div class="field"><label>${label}</label><input id="cstat-${id}" type="${opt.type||"text"}"${opt.type==="number"?` min="0" step="${opt.step||"0.01"}"`:""} value="${cstatAttr(d[id])}" placeholder="${cstatAttr(opt.ph||"")}"/></div>`;
  const ligne=(...x)=>`<div class="field-row">${x.join("")}</div>`;
  const titre=t=>`<div style="font-weight:700;font-size:13px;color:${TH.c1};margin:14px 0 6px">${t}</div>`;
  showModal(`Gestion et étude statistique — ${ctrEsc(c.nom)}`,`
    ${!c.siret||!c.formeJuridique||!c.contact||!c.representantQualite?`<div style="background:#fffbeb;border:1.5px solid #fcd34d;color:#92400e;border-radius:9px;padding:10px 12px;font-size:12.5px;margin-bottom:10px">La fiche client est incomplète (forme juridique, SIRET, représentant ou qualité) : ces mentions sortiront en « à compléter ».</div>`:""}
    ${titre("Contrat")}
    ${ligne(champ("num","N° du contrat"),champ("debut","Date de début",{type:"date"}))}
    ${ctrDureeChamp("cstat-duree",d.duree)}
    ${champ("site","Site concerné",{ph:"Nom et adresse du site"})}
    ${ligne(champ("representant","Signataire (Prestataire)"),champ("qualite","Qualité"))}
    ${titre("Prix")}
    ${ligne(champ("prixGestion","Maintenance (€ HT / mois)",{type:"number"}),champ("prixStat","Étude statistique (€ HT / mois)",{type:"number"}))}
    ${ligne(champ("tauxHoraire","Hors contrat (€ HT / heure)",{type:"number"}),champ("deplacement","Déplacement hors contrat (€ HT)",{type:"number"}))}
    ${titre("Système")}
    ${ligne(champ("nbCameras","Nombre de caméras",{type:"number",step:"1"}),champ("depannages","Dépannages inclus / an",{type:"number",step:"1"}))}
    ${champ("enregistreur","Enregistreur",{ph:"Marque, modèle, emplacement"})}
    <div class="field"><label>Caméras (une par ligne)</label><textarea id="cstat-cameras" style="min-height:90px" placeholder="Entrée principale ; marque et modèle ; oui">${ctrEsc(d.cameras)}</textarea></div>
    <div style="font-size:11.5px;color:#94a3b8;margin-top:-4px">Emplacement ; marque et modèle ; comptage oui ou non</div>
    <div class="field"><label>Méthode de comptage</label><select id="cstat-methode"><option value="">— À préciser —</option>${CSTAT_METHODES.map(m=>`<option${d.methode===m?" selected":""}>${m}</option>`).join("")}</select></div>
    ${titre("Autorisation préfectorale et données")}
    ${ligne(champ("autorisation","N° d'autorisation"),champ("conservation","Conservation (jours)",{type:"number",step:"1"}))}
    ${ligne(champ("autoDebut","Délivrée le",{type:"date"}),champ("autoFin","Valable jusqu'au",{type:"date"}))}
    ${champ("contactDonnees","Contact du client pour les données",{ph:"Nom, e-mail"})}
    ${titre("Assurance professionnelle")}
    ${ligne(champ("assureur","Assureur"),champ("police","N° de police"))}
  `,`
    <button class="btn-cancel" onclick="closeModal()">Annuler</button>
    <button class="btn-save" style="background:#64748b" onclick="enregistrerContratStat('${c.id}')">Enregistrer</button>
    <button class="btn-save" style="background:${TH.c1}" onclick="genererContratStatPDF('${c.id}')">📄 PDF</button>
  `);
}
function cstatLire(){ const d={}; CSTAT_TXT.forEach(k=>{const e=document.getElementById("cstat-"+k); if(e) d[k]=e.value.trim();}); d.duree=ctrDureeLire("cstat-duree"); return d; }
function cstatControle(d){
  if(!ctrDureeControle(d.duree)) return false;
  if(cstatNb(d.conservation)>30){ alert("La durée de conservation des images ne peut pas dépasser un mois (30 jours)."); return false; }
  if(d.autoDebut&&d.autoFin&&d.autoFin<d.autoDebut){ alert("La fin de l'autorisation préfectorale est antérieure à sa délivrance."); return false; }
  return true;
}
function cstatGarder(clientId,d){ CLIENTS=CLIENTS.map(c=>c.id===clientId?{...c,contratStat:d}:c); }
function enregistrerContratStat(clientId){
  const d=cstatLire(); if(!cstatControle(d)) return;
  cstatGarder(clientId,d);
  logActivity("Contrat avec étude statistique","Informations enregistrées : "+((CLIENTS.find(c=>c.id===clientId)||{}).nom||""));
  closeModal();renderPage();
}

function CONTRAT_STAT_TEXTE(c,d){
  const nb=cstatNb(d.nbCameras), cams=nb?`${nb} caméra${nb>1?"s":""}`:"[nombre] caméras";
  const dep=cstatNb(d.depannages), depTxt=dep===null?"[nombre]":String(dep);
  const horaires=(TH.horaires||"").trim()||"[horaires]";
  return [
    {t:"Objet et documents contractuels",b:[
      ["p","Le contrat fixe les conditions dans lesquelles le Prestataire assure la gestion technique du Système et l'étude statistique de fréquentation. Il comprend le présent document et ses annexes 1 à 4. En cas de contradiction, le présent document prévaut, sauf pour la protection des données, où l'annexe 4 prévaut."]]},
    {t:"Gestion technique du Système",b:[
      ["p","Le Prestataire assure :"],
      ["bullets",[
        `une visite préventive tous les 6 mois : contrôle des ${cams}, de l'enregistreur, du réseau, des alimentations et de l'horodatage, nettoyage des optiques accessibles, vérification de la durée d'enregistrement ;`,
        "la vérification à distance du bon fonctionnement du Système, si le Client autorise une connexion sécurisée ;",
        "les mises à jour de sécurité proposées par le fabricant ;",
        "la gestion des comptes d'accès techniques, sur instruction écrite du Client ;",
        `l'assistance par téléphone et e-mail, hors jours fériés, aux horaires suivants : ${horaires} ;`,
        `jusqu'à ${depTxt} dépannages sur site par année de contrat, en plus des visites préventives, dans les délais de l'article 3 ;`,
        "un compte rendu écrit après chaque visite ou intervention."]],
      ["sub","Dépannages inclus"],
      ["p",`Les ${depTxt} dépannages annuels ne sont pas reportables d'une année sur l'autre. L'assistance par téléphone, par e-mail et à distance n'est pas décomptée. Ne sont pas décomptées non plus les interventions couvertes par la garantie ou rendues nécessaires par une faute du Prestataire. Au-delà de ce nombre, l'intervention est facturée aux tarifs hors contrat de l'annexe 3, après accord écrit du Client.`],
      ["p","Les pièces, consommables et remplacements hors garantie font l'objet d'un devis accepté avant toute intervention."],
      ["sub","Prestations exclues"],
      ["p","Le Prestataire n'assure ni surveillance humaine des images en direct ou en différé, ni télésurveillance, ni levée de doute, ni gardiennage. Ces activités relèvent de la sécurité privée et supposent une autorisation spécifique."],
      ["p","Sont également exclus les dommages dus au vandalisme, à la foudre, aux intempéries, à une coupure électrique ou Internet, ou à l'intervention d'un tiers. Leur réparation est possible sur devis."]]},
    {t:"Délais d'intervention",b:[
      ["p","Les délais courent à partir du signalement écrit du Client, pendant les horaires de l'article 2."],
      ["table",[["Niveau","Situation","Prise en charge","Intervention sur site"],
        ["Critique","Enregistreur arrêté ou plus de 5 caméras hors service","4 heures ouvrées","1 jour ouvré"],
        ["Majeur","Une à 5 caméras hors service","1 jour ouvré","3 jours ouvrés"],
        ["Mineur","Réglage, question, défaut sans perte d'image","2 jours ouvrés","Prochaine visite ou date convenue"]]],
      ["p","Si une pièce doit être commandée, le délai de réparation est prolongé du délai de livraison, que le Prestataire communique au Client."]]},
    {t:"Étude statistique de fréquentation",b:[
      ["sub","4.1 Contenu"],
      ["p","Le Prestataire fournit des comptages et indicateurs de fréquentation agrégés, décrits en annexe 2, sous forme de tableau de bord et de rapport mensuel. L'étude est réalisée chaque mois et porte sur le mois civil écoulé."],
      ["sub","4.2 Limites impératives"],
      ["p","L'étude ne comporte ni reconnaissance faciale, ni identification, ni suivi individuel d'une personne, ni analyse de l'âge, du genre, de l'origine ou des émotions, ni enregistrement du son. Elle ne sert ni à contrôler les salariés, ni à prendre une décision visant une personne."],
      ["p","Les images analysées pour le comptage ne sont pas conservées à cette fin. Seuls des résultats agrégés et anonymes sont conservés et transmis au Client."],
      ["sub","4.3 Conditions préalables"],
      ["p","L'étude statistique ne démarre qu'après réunion de toutes les conditions suivantes :"],
      ["ol",[
        "confirmation écrite, par le délégué à la protection des données du Client ou un conseil juridique, que la méthode retenue en annexe 2 est licite sur ce site ;",
        "autorisation préfectorale du Système en cours de validité, et modification de celle-ci si elle est nécessaire ;",
        "analyse d'impact (AIPD) réalisée, ou justification écrite de son absence ;",
        "registre des traitements, panneaux et page d'information mis à jour pour mentionner la finalité statistique ;",
        "information des salariés et, s'il existe, consultation du comité social et économique ;",
        "signature par les deux parties d'un procès-verbal de démarrage."]],
      ["p","Tant que ces conditions ne sont pas réunies, l'étude n'est ni activée ni facturée. Les autres prestations se poursuivent normalement."],
      ["sub","4.4 Méthode de comptage"],
      ["p","Si les caméras existantes ne peuvent pas être utilisées, techniquement ou juridiquement, le Prestataire propose par devis des capteurs de comptage dédiés. Le Client reste libre de refuser ; l'étude est alors retirée du contrat sans indemnité."],
      ["sub","4.5 Fiabilité"],
      ["p","Les résultats sont des estimations. Avant la mise en service, les parties comparent les chiffres à un comptage manuel d'au moins une heure sur chaque point de comptage. L'écart constaté est inscrit au procès-verbal. L'objectif est un écart inférieur ou égal à 10 %."],
      ["p","Le Client reste seul responsable des décisions prises à partir des résultats."]]},
    {t:"Obligations du Prestataire",b:[
      ["p","Le Prestataire exécute ses prestations avec soin, selon une obligation de moyens. Il respecte les délais de l'article 3, emploie du personnel compétent et tenu à la confidentialité, et signale sans tarder toute anomalie ou faille de sécurité constatée."],
      ["p",`Il déclare être assuré en responsabilité civile professionnelle auprès de ${cstatVal(d.assureur,"assureur")}, police n° ${cstatVal(d.police)}, et remet une attestation à la signature.`]]},
    {t:"Obligations du Client",b:[
      ["p","Le Client :"],
      ["bullets",[
        "détient et renouvelle l'autorisation préfectorale du Système, et en remet une copie au Prestataire ;",
        "respecte la durée de conservation des images fixée par cette autorisation, qui ne peut dépasser un mois ;",
        "désigne les personnes habilitées à accéder aux images, techniciens du Prestataire compris ;",
        "informe le public et ses salariés, et répond aux demandes d'accès aux images ;",
        "garantit l'accès au site, l'alimentation électrique et la connexion Internet ;",
        "signale rapidement toute panne et ne fait pas intervenir de tiers sur le Système sans prévenir le Prestataire."]]]},
    {t:"Durée et renouvellement",b:[
      ["p",`Le contrat prend effet le ${cstatDate(d.debut)} pour une durée de ${Number(d.duree)||CSTAT_DUREE} mois. Il se renouvelle ensuite par périodes de 12 mois, sauf refus notifié par lettre recommandée avec avis de réception au moins 2 mois avant l'échéance.`],
      ["p","Le Prestataire rappelle cette faculté au Client par écrit, entre 3 et 1 mois avant la date limite de refus."]]},
    {t:"Prix et révision",b:[
      ["p",`Les prix figurent en annexe 3. Ils sont exprimés en euros hors taxes et majorés de la TVA au taux en vigueur en Martinique, soit ${String(CONTRAT_TVA).replace(".",",")} % à la date de signature.`],
      ["p","Le prix peut être révisé une fois par an, à la date anniversaire, selon la formule suivante : P1 = P0 × (S1 / S0). P0 est le prix en cours. S0 et S1 sont les derniers indices ICHT-IME (coût du travail, industries mécaniques et électriques) publiés par l'INSEE, respectivement à la signature ou à la précédente révision, et à la date de révision."]]},
    {t:"Facturation et paiement",b:[
      ["p","Les prestations récurrentes sont facturées mensuellement, d'avance. Les factures sont payables à 30 jours à compter de leur date d'émission, par virement ou prélèvement, sans escompte pour paiement anticipé."],
      ["p","Tout retard entraîne de plein droit des pénalités calculées au taux de trois fois l'intérêt légal, ainsi qu'une indemnité forfaitaire de 40 € pour frais de recouvrement."],
      ["p","En cas d'impayé persistant 30 jours après une mise en demeure, le Prestataire peut suspendre ses prestations, après en avoir averti le Client par écrit. Il ne coupe pas pour autant l'enregistrement ni l'accès du Client à son Système."]]},
    {t:"Données personnelles",b:[
      ["p","Le Client est responsable du traitement des images et de l'étude statistique. Le Prestataire agit comme sous-traitant, uniquement sur instruction écrite du Client, dans les conditions de l'annexe 4."],
      ["p","Le Prestataire n'accède aux images que si c'est indispensable à une opération technique. Il n'en fait aucune copie, sauf demande écrite du Client."]]},
    {t:"Confidentialité",b:[
      ["p","Chaque partie garde confidentielles les informations reçues de l'autre, notamment les plans, les emplacements de caméras, les identifiants et les images. Cette obligation dure pendant le contrat et 5 ans après sa fin."]]},
    {t:"Propriété et réutilisation des résultats",b:[
      ["p","Le Client est propriétaire de son matériel, de ses images et des résultats statistiques produits pour lui. Le Prestataire conserve ses droits sur ses logiciels, tableaux de bord et méthodes ; le Client peut les utiliser pendant la durée du contrat."],
      ["p","Le Prestataire ne publie ni ne réutilise les résultats du Client sans son accord écrit."]]},
    {t:"Responsabilité",b:[
      ["p","Le Système contribue à la sécurité du site mais ne garantit pas l'absence de vol, de dégradation ou d'agression."],
      ["p","La responsabilité du Prestataire est limitée aux dommages directs et prouvés, dans la limite des sommes hors taxes versées par le Client au cours des 12 mois précédant le dommage. Cette limite ne s'applique ni aux dommages corporels, ni à la faute lourde ou intentionnelle, ni aux cas où la loi l'interdit."],
      ["p","Aucune partie n'est responsable d'un manquement causé par un événement de force majeure au sens de l'article 1218 du Code civil."]]},
    {t:"Résiliation",b:[
      ["sub","Pour faute"],
      ["p","Si une partie manque gravement à ses obligations et n'y remédie pas dans les 30 jours suivant une mise en demeure recommandée, l'autre peut résilier le contrat, sans préjudice des dommages et intérêts."],
      ["sub","Étude statistique seule"],
      ["p","Chaque partie peut y mettre fin avec un préavis de 2 mois, sans indemnité et sans effet sur le reste du contrat. Elle est suspendue immédiatement si une autorité l'exige ou si une condition de l'article 4.3 n'est plus remplie."],
      ["sub","Départ anticipé du Client"],
      ["p",`Hors faute du Prestataire, le Client qui met fin au contrat avant les ${Number(d.duree)||CSTAT_DUREE} mois verse une indemnité égale à 25 % des redevances de gestion hors taxes restant dues jusqu'à l'échéance.`]]},
    {t:"Fin du contrat",b:[
      ["p","Dans les 30 jours suivant la fin du contrat, le Prestataire remet au Client ses identifiants, la documentation du Système et un export de ses statistiques. Il supprime ensuite ses propres accès et les données du Client, sauf obligation légale de conservation."]]},
    {t:"Cession et sous-traitance",b:[
      ["p","Le contrat ne peut être cédé sans l'accord écrit de l'autre partie. Le Prestataire peut faire appel à des sous-traitants techniques, dont il reste responsable. Les sous-traitants ayant accès à des données personnelles relèvent de l'annexe 4."]]},
    {t:"Droit applicable et litiges",b:[
      ["p","Le contrat est soumis au droit français. Les parties recherchent d'abord une solution amiable pendant 30 jours à compter de la notification écrite du différend. À défaut d'accord, le litige est porté devant le tribunal compétent selon les règles de droit commun."],
      ["p","Toute modification du contrat fait l'objet d'un avenant signé par les deux parties."]]},
    // Engagement propre à AD Secure Concept : absent des contrats des autres abonnés
    ...(isADS(TH)?[{t:"Continuité et pérennité du Système",b:[
      ["p","Le départ d'un dirigeant ou d'un associé du Prestataire ne met pas fin au contrat. Le Prestataire en informe le Client par écrit et lui indique son nouvel interlocuteur."],
      ["p","Les dirigeants du Prestataire en fonction à la signature resteront présents aux côtés du Client, même s'ils quittent l'entreprise, jusqu'à la fin du contrat. Ils rechercheront avec lui des solutions pour pérenniser le Système : transmission des informations techniques, accompagnement du nouvel interlocuteur ou orientation vers un autre professionnel qualifié."],
      ["p","Cet engagement est une obligation de moyens. Il s'exerce dans le respect de la confidentialité et de la protection des données prévues aux articles 10 et 11. Toute prestation supplémentaire fait l'objet d'un devis accepté par le Client."]]}]:[]),
  ].map((a,i)=>({...a,n:i+1}));
}
function CONTRAT_STAT_ANNEXES(c,d){
  const nb=cstatNb(d.nbCameras), pg=cstatNb(d.prixGestion), ps=cstatNb(d.prixStat), tva=String(CONTRAT_TVA).replace(".",",");
  const totaux=pg!==null&&ps!==null
    ?`Avec la TVA à ${tva} %, la maintenance s'élève à ${ctrEur(ctrTTC(pg))} TTC par mois. Une fois l'étude démarrée, le total est de ${ctrEur(pg+ps)} HT, soit ${ctrEur(ctrTTC(pg+ps))} TTC par mois. `:"";
  return [
    {t:"Annexe 1 – Site et matériel",b:[
      ["p",`Site : ${cstatVal(d.site,"nom et adresse du site")}.`],
      ["p",`Autorisation préfectorale n° ${cstatVal(d.autorisation)}, délivrée le ${cstatDate(d.autoDebut)}, valable jusqu'au ${cstatDate(d.autoFin)}. Durée de conservation autorisée : ${cstatVal(d.conservation,"nombre")} jours.`],
      ["p",`Enregistreur : ${cstatVal(d.enregistreur,"marque, modèle, emplacement")}.`],
      ["table",[["N°","Emplacement","Marque et modèle","Comptage (oui/non)"],...cstatCameras(d)]]]},
    {t:"Annexe 2 – Étude statistique",b:[
      ["p",`Méthode retenue : ${d.methode?d.methode.charAt(0).toLowerCase()+d.methode.slice(1):"[caméras existantes ou capteurs dédiés]"}.`],
      ["table",[["Indicateur","Points de mesure","Détail fourni"],
        ["Entrées et sorties","Accès du site","Par heure et par jour"],
        ["Heures et jours de pointe","Accès du site","Par semaine et par mois"],
        ["Fréquentation des zones","Allées principales","Par zone, sans addition au total du site"],
        ["Véhicules et occupation","Parking","Par heure, sans lecture des plaques"]]],
      ["p","Rapport : mensuel, remis au plus tard le 10 du mois suivant, au format PDF, avec accès au tableau de bord."],
      ["p","Pour préserver l'anonymat, aucun résultat n'est fourni sur une période inférieure à une heure. Les résultats agrégés sont conservés 36 mois."]]},
    {t:"Annexe 3 – Conditions financières",b:[
      ["table",[["Prestation","Facturation","Prix HT"],
        [`Gestion technique et maintenance des ${nb||"[nombre]"} caméras`,"Par mois",cstatPrix(d.prixGestion)],
        ["Étude statistique, mise en service comprise","Par mois, à partir du procès-verbal de démarrage",cstatPrix(d.prixStat)],
        ["Intervention hors contrat, main-d'œuvre","Par heure, première heure due",cstatPrix(d.tauxHoraire)],
        ["Déplacement hors contrat","Forfait",cstatPrix(d.deplacement)]]],
      ["p",totaux+"Les pièces, remplacements et capteurs de comptage dédiés ne sont pas compris et font l'objet d'un devis."]]},
    {t:"Annexe 4 – Sous-traitance des données personnelles",b:[
      ["p","Cette annexe applique l'article 28 du Règlement général sur la protection des données (RGPD)."],
      ["table",[["Élément","Description"],
        ["Finalités","Maintenance du Système ; production de statistiques anonymes de fréquentation"],
        ["Nature des opérations","Accès technique ponctuel ; analyse automatisée sans conservation d'images ; agrégation"],
        ["Personnes concernées","Visiteurs, salariés, commerçants et prestataires du site"],
        ["Données","Images des caméras, sans son ni donnée biométrique ; comptes d'accès et journaux techniques"],
        ["Durée","Celle du contrat"],
        ["Contact du Client pour les données",cstatVal(d.contactDonnees,"nom, e-mail")],
        ["Contact du Prestataire",cstatVal(TH.email,"e-mail")]]],
      ["p","Le Prestataire s'engage à :"],
      ["bullets",[
        "traiter les données uniquement sur instruction documentée du Client, et l'avertir si une instruction lui paraît illégale ;",
        "limiter l'accès aux personnes habilitées et tenues à la confidentialité ;",
        "protéger les accès : comptes nominatifs, mots de passe robustes, double authentification si le matériel le permet, connexion à distance chiffrée, journal des accès ;",
        "ne pas exposer directement les caméras ni l'enregistreur sur Internet ;",
        "avertir le Client de toute violation de données dans les 48 heures après en avoir pris connaissance, avec les informations utiles à la notification à la CNIL ;",
        "aider le Client à répondre aux demandes des personnes, à réaliser l'analyse d'impact et à échanger avec les autorités ;",
        "supprimer ou restituer les données à la fin du contrat, au choix du Client ;",
        "tenir à disposition les éléments prouvant le respect de ces obligations et permettre un audit, avec un préavis de 15 jours."]],
      ["p","Le Prestataire peut s'appuyer sur des partenaires techniques pour l'étude statistique et répond de leur travail envers le Client. Aucun partenaire n'accède aux images ou à d'autres données personnelles sans que le Client ait été informé par écrit, au préalable, de son identité et de sa mission. Le Client dispose alors de 15 jours pour s'y opposer. Ce partenaire est lié par un contrat écrit imposant les mêmes obligations que la présente annexe."],
      ["p","Les résultats agrégés sont hébergés dans l'Union européenne. Tout transfert de données personnelles hors de l'Union européenne suppose l'accord écrit du Client et les garanties prévues par le RGPD."]]},
  ];
}
// Échappe le texte puis surligne ce qui reste entre crochets
function cstatTxt(s){ return ctrEsc(s).replace(/ ([;:€%])/g,"\u00a0$1").replace(/\[[^\]]+\]/g,x=>`<mark>${x}</mark>`); }
function cstatBlocs(blocs){
  return blocs.map(([type,v])=>{
    if(type==="p") return `<p class="art-p">${cstatTxt(v)}</p>`;
    if(type==="sub") return `<p class="art-sub">${cstatTxt(v)}</p>`;
    if(type==="bullets"||type==="ol"){const b=type==="ol"?"ol":"ul";return `<${b} class="art-ul">${v.map(x=>`<li>${cstatTxt(x)}</li>`).join("")}</${b}>`;}
    if(type==="table") return `<table class="grille"><thead><tr>${v[0].map(x=>`<th>${cstatTxt(x)}</th>`).join("")}</tr></thead><tbody>${v.slice(1).map(l=>`<tr>${l.map(x=>`<td>${cstatTxt(x)||"&nbsp;"}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    return "";
  }).join("");
}
function contratStatHTML(c,d){
  const nom=`${TH.nom} ${TH.sous||""}`.trim();
  const rows=r=>`<table class="party">${r.map(([l,v])=>`<tr><td class="lbl">${cstatTxt(l)}</td><td>${cstatTxt(v)}</td></tr>`).join("")}</table>`;
  const rep=`${cstatVal(d.representant,"nom")}, ${cstatVal(d.qualite,"qualité")}`;
  const nb=cstatNb(d.nbCameras);
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"/><title>Contrat gestion et statistiques — ${ctrEsc(c.nom)}</title>
  <style>
    @page{size:A4;margin:14mm 14mm 16mm}
    *{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    body{font-family:'Helvetica Neue',Arial,sans-serif;color:#1A2118;font-size:12.5px;line-height:1.55;padding:24px}
    @media print{body{padding:0}}
    h1{text-align:center;font-size:22px;line-height:1.25;color:${TH.sidebar};margin-bottom:4px}
    .duree{text-align:center;font-style:italic;color:#64748b;font-size:12px;margin-bottom:18px}
    h2{color:${TH.c1};font-size:15px;margin:18px 0 10px;border-bottom:2px solid ${TH.c1}33;padding-bottom:4px;page-break-after:avoid}
    h3{color:${TH.sidebar};font-size:13.5px;margin:16px 0 6px;page-break-after:avoid}
    table{width:100%;border-collapse:collapse;margin-bottom:12px}
    td,th{border:1px solid #e2e8f0;padding:7px 10px;font-size:12px;vertical-align:top;text-align:left}
    th{background:${TH.sidebar};color:#fff} thead{display:table-header-group} tr{page-break-inside:avoid}
    td.lbl{background:${TH.sand}55;font-weight:700;width:32%}
    .art-p{margin-bottom:8px} .art-sub{font-weight:700;margin:8px 0 5px;page-break-after:avoid}
    .art-ul{margin:0 0 8px 20px} .art-ul li{margin-bottom:4px}
    mark{background:#fde68a;color:#78350f;padding:0 2px}
    .annexe{page-break-before:always}
    .sign{display:flex;gap:30px;margin-top:20px;page-break-inside:avoid;min-height:130px} .sign div{flex:1}
  </style></head><body>
    <h1>Contrat de gestion de vidéosurveillance avec étude statistique</h1>
    <div class="duree">Contrat n° ${cstatTxt(cstatVal(d.num))} · Durée : ${Number(d.duree)||CSTAT_DUREE} mois · Client professionnel</div>
    <h2>Entre les soussignés</h2>
    ${rows([["Le Prestataire",nom],["Forme juridique",isADS(TH)?"SAS au capital de 300 €":"[forme juridique]"],["Siège social",cstatVal(TH.contratSiege,"adresse")],["SIREN",cstatVal(TH.contratSiren)],["Contact",[TH.tel,TH.email].filter(Boolean).join(" · ")||"[contact]"],["Représenté par",rep]])}
    ${rows([["Le Client",cstatVal(c.nom,"dénomination")],["Forme juridique",cstatVal(c.formeJuridique)],["Adresse",cstatVal(c.adresse,"adresse")],["SIRET",cstatVal(c.siret)],["Représenté par",`${cstatVal(c.contact,"nom")}, ${cstatVal(c.representantQualite,"qualité")}`]])}
    <h2>Préambule</h2>
    ${cstatBlocs([["p",`Le Client exploite le site suivant : ${cstatVal(d.site,"nom et adresse du site")}. Ce site ouvert au public est équipé de ${nb||"[nombre]"} caméras (le « Système »). Le Client confie au Prestataire la gestion technique du Système et, sous les conditions de l'article 4, la production de statistiques de fréquentation anonymes.`],["p","Le Client déclare être propriétaire du matériel et agir pour les besoins de son activité professionnelle."]])}
    ${CONTRAT_STAT_TEXTE(c,d).map(a=>`<h3>Article ${a.n} – ${ctrEsc(a.t)}</h3>${cstatBlocs(a.b)}`).join("")}
    <p style="margin-top:22px">Fait à ______________________, le ______________________, en deux exemplaires originaux.</p>
    <div class="sign"><div><strong>Pour le Prestataire</strong><br/>${ctrEsc(nom)}<br/>${cstatTxt(rep)}<br/><br/>Signature et cachet :</div><div><strong>Pour le Client</strong><br/>${ctrEsc(c.nom)}<br/>${cstatTxt(`${cstatVal(c.contact,"nom")}, ${cstatVal(c.representantQualite,"qualité")}`)}<br/><br/>Signature et cachet :</div></div>
    ${CONTRAT_STAT_ANNEXES(c,d).map(a=>`<h2 class="annexe">${ctrEsc(a.t)}</h2>${cstatBlocs(a.b)}`).join("")}
  </body></html>`;
}
function genererContratStatPDF(clientId){
  const c=CLIENTS.find(x=>x.id===clientId); if(!c) return;
  const d=cstatLire(); if(!cstatControle(d)) return;
  const html=contratStatHTML(c,d);
  const w=window.open("","_blank");
  if(!w){alert("Veuillez autoriser les fenêtres pop-up pour générer le PDF.");return;}
  cstatGarder(clientId,d);
  w.document.write(html.replace("</body>",`<script>window.onload=()=>{setTimeout(()=>window.print(),400);}<\/script></body>`));w.document.close();
  logActivity("Génération contrat","Contrat gestion et étude statistique (PDF) : "+c.nom);
  closeModal();renderPage();
}

// ══ Option « étude statistique » du contrat de maintenance professionnel (17-contrats.js) ══
// Sans l'option, le contrat de maintenance sort identique au mot près.
// Durée de l'option : 0 = même durée que le contrat, sinon nombre de mois à partir du démarrage de l'étude
const OPT_STAT_DUREES=[3,6,12,24,36,48,60];
function optDureeChamp(id){
  return `<div class="field"><label>Durée de l'option</label><select id="${id}" onchange="document.getElementById('${id}-autre').style.display=this.value==='autre'?'block':'none'">
      <option value="0">Même durée que le contrat</option>
      ${OPT_STAT_DUREES.map(n=>`<option value="${n}">${n} mois${n>=12?` (${n/12} an${n>12?"s":""})`:""}</option>`).join("")}
      <option value="autre">Autre durée…</option></select>
    <input type="number" inputmode="numeric" min="1" max="${CONTRAT_DUREE_MAX}" step="1" id="${id}-autre" placeholder="Nombre de mois" style="margin-top:6px;display:none"/></div>`;
}
function optDureeLire(id){
  const e=document.getElementById(id); if(!e) return 0;
  if(e.value!=="autre") return Number(e.value);
  const n=Number(document.getElementById(id+"-autre").value);
  return Number.isInteger(n)&&n>=1&&n<=CONTRAT_DUREE_MAX?n:null;
}
const OPT_DUREE_ERREUR=`Indiquez la durée de l'option en mois entiers, entre 1 et ${CONTRAT_DUREE_MAX}.`;
function optStatChamps(c){
  const prix=(c.contratStat&&c.contratStat.prixStat)||"";
  return `<div style="border:1.5px solid #3286A033;background:#3286A00d;border-radius:9px;padding:10px 12px;margin:4px 0 8px">
    <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;cursor:pointer"><input type="checkbox" id="ctr-optstat" onchange="document.getElementById('ctr-optstat-det').style.display=this.checked?'block':'none'"/> 📊 Ajouter l'option étude statistique (surcoût mensuel)</label>
    <div id="ctr-optstat-det" style="display:none;margin-top:8px">
      <div class="field" style="margin-bottom:4px"><label>Surcoût de l'option (€ HT / mois)</label><input type="number" min="0" step="0.01" id="ctr-optstat-prix" value="${cstatAttr(prix)}"/></div>
      ${optDureeChamp("ctr-optstat-duree")}
      <div style="font-size:11.5px;color:#64748b">S'ajoute à la mensualité du forfait. Client professionnel uniquement. Facturée à partir du démarrage de l'étude.</div>
    </div>
  </div>`;
}
function optStatLire(){
  const e=document.getElementById("ctr-optstat"); if(!e||!e.checked) return null;
  return {prixHT:cstatNb(document.getElementById("ctr-optstat-prix").value),dureeMois:optDureeLire("ctr-optstat-duree")};
}
function optStatControle(opts){
  if(!opts.optStat) return true;
  if(opts.version!=="pro"){ alert("L'option étude statistique est réservée aux clients professionnels : choisissez la version « Client professionnel »."); return false; }
  if(!opts.optStat.prixHT){ alert("Indiquez le prix mensuel de l'option étude statistique."); return false; }
  if(opts.optStat.dureeMois===null){ alert(OPT_DUREE_ERREUR); return false; }
  if(opts.optStat.dureeMois>opts.dureeMois){ alert(`L'option (${opts.optStat.dureeMois} mois) ne peut pas durer plus longtemps que le contrat (${opts.dureeMois} mois).`); return false; }
  return true;
}
function contratStatRecap(m){
  const o=m.optStat.prixHT, tot=ctrArrondi(Number(m.prixHT||0)+o);
  return [["Option étude statistique",`${ctrEur(o)} HT, soit ${ctrEur(ctrTTC(o))} TTC par mois, à partir du démarrage de l'étude`],
    ...(m.optStat.dureeMois?[["Durée de l'option",`${m.optStat.dureeMois} mois à partir du démarrage de l'étude`]]:[]),
    ...(m.forfait||m.prixPerso?[["Total mensuel, option démarrée",`${ctrEur(tot)} HT, soit ${ctrEur(ctrTTC(tot))} TTC`]]:[])];
}
function ctrArrondi(n){ return Math.round(n*100)/100; }
function CONTRAT_ARTICLE_STAT(m){
  const o=m.optStat.prixHT;
  return {t:"Option : étude statistique de fréquentation",b:[
    ["sub","Contenu"],
    ["p","Le Prestataire fournit chaque mois des comptages de fréquentation agrégés et anonymes portant sur le mois civil écoulé. Le rapport est remis au format PDF au plus tard le 10 du mois suivant. Selon les points de comptage retenus par écrit entre les Parties, il comprend :"],
    ["bullets",["les entrées et sorties, par heure et par jour ;","les heures et jours de pointe ;","la fréquentation des zones principales, sans addition au total du site ;","le nombre de véhicules et l'occupation du parking, sans lecture des plaques."]],
    ["p","Les résultats sont des estimations, comparées avant la mise en service à un comptage manuel d'au moins une heure par point de comptage. Le Client reste seul responsable des décisions prises à partir de ces résultats."],
    ["sub","Limites impératives"],
    ["p","L'étude ne comporte ni reconnaissance faciale, ni identification, ni suivi individuel, ni analyse de l'âge, du genre, de l'origine ou des émotions, ni enregistrement du son. Elle ne sert ni à contrôler les salariés, ni à prendre une décision visant une personne. Les images analysées ne sont pas conservées à cette fin ; aucun résultat ne porte sur une période inférieure à une heure."],
    ["sub","Conditions préalables au démarrage"],
    ["bullets",[
      "confirmation écrite, par le délégué à la protection des données du Client ou un conseil juridique, que la méthode de comptage est licite sur le site ;",
      "autorisation préfectorale en cours de validité lorsqu'elle est requise, modifiée si nécessaire ;",
      "analyse d'impact réalisée, ou justification écrite de son absence ;",
      "registre des traitements, panneaux et information du public mis à jour pour mentionner la finalité statistique ;",
      "information des salariés et, s'il existe, consultation du comité social et économique ;",
      "procès-verbal de démarrage signé par les deux Parties."]],
    ["p","Tant que ces conditions ne sont pas réunies, l'option n'est ni activée ni facturée ; la maintenance se poursuit normalement. Si les caméras existantes ne peuvent pas être utilisées, des capteurs de comptage dédiés sont proposés sur devis."],
    ...(m.optStat.dureeMois?[["sub","Durée"],
    ["p",`L'option est souscrite pour une durée de ${ctrEnLettres(m.optStat.dureeMois)} (${m.optStat.dureeMois}) mois à compter du procès-verbal de démarrage, sans dépasser la fin du contrat. Elle prend fin de plein droit à cette échéance, ainsi que sa facturation, sauf prolongation convenue par écrit entre les Parties. La maintenance se poursuit normalement.`]]:[]),
    ["sub","Prix"],
    ["p",`L'option est facturée ${ctrEur(o)} HT, soit ${ctrEur(ctrTTC(o))} TTC par mois, à compter du procès-verbal de démarrage, en plus de la redevance de l'Article 7 et selon les mêmes modalités.`],
    ["sub","Données personnelles"],
    ["p","Par complément à l'Article 9, le Client donne instruction au Prestataire de traiter les images pour produire ces statistiques anonymes, le Client restant responsable de ce traitement. Le Prestataire peut s'appuyer sur des partenaires techniques et répond de leur travail. Aucun partenaire n'accède aux images sans l'autorisation écrite préalable du Client, donnée après communication de son identité et de sa mission."],
    ["sub","Fin de l'option"],
    ["p","Chaque Partie peut mettre fin à l'option seule, par écrit, avec un préavis de deux (2) mois, sans indemnité et sans effet sur le reste du contrat, par exception à l'Article 10.2. L'option est suspendue immédiatement si une autorité l'exige ou si une condition préalable n'est plus remplie."],
  ]};
}

// Contrat signé : x.optionStat={prixHT,depuis,dureeMois,fin} (dureeMois 0 ou absent = durée du contrat, sans fin propre). x.prixHT contient l'option (statistiques, relances et courriers lisent x.prixHT).
// Options arrivées à terme (ou à moins de 30 jours) : la mensualité doit être ramenée au prix sans option
function optStatAlertes(){
  const lim=addDays(getToday(),30);
  return CLIENTS.flatMap(c=>(c.contratsSignes||[]).filter(x=>!x.resilie&&x.optionStat&&x.optionStat.fin&&x.optionStat.fin<=lim).map(x=>({c,fin:x.optionStat.fin,fini:x.optionStat.fin<getToday()}))).sort((a,b)=>a.fin.localeCompare(b.fin));
}
function optStatLigne(c,x){
  if(!MP().video||x.version!=="pro") return "";
  const lien=(txt,act)=>`<button style="border:none;background:none;color:${TH.c1};text-decoration:underline;cursor:pointer;font:inherit;padding:0" onclick="${act}">${txt}</button>`;
  const st="font-size:11px;margin-top:2px;color:"+TH.txt+"77";
  if(x.optionStat) return `<div style="${st}">📊 Étude statistique : ${fMoney(x.optionStat.prixHT)} HT/mois, comprise ci-dessus, depuis le ${cstatDate(x.optionStat.depuis)}${x.optionStat.fin?(x.optionStat.fin<getToday()?` · <strong style="color:#b91c1c">terminée le ${cstatDate(x.optionStat.fin)}, à retirer</strong>`:` jusqu'au ${cstatDate(x.optionStat.fin)} (${x.optionStat.dureeMois} mois)`):""}${x.resilie?"":" · "+lien("retirer",`retirerOptStat('${c.id}','${x.id}')`)}</div>`;
  return x.resilie?"":`<div style="${st}">📊 ${lien("Ajouter l'option étude statistique",`modalOptStat('${c.id}','${x.id}')`)}</div>`;
}
function optStatContrat(clientId,docId){ const c=CLIENTS.find(y=>y.id===clientId); const x=c&&(c.contratsSignes||[]).find(y=>y.id===docId); return x?{c,x}:null; }
function modalOptStat(clientId,docId){
  const o=optStatContrat(clientId,docId); if(!o) return;
  showModal("Option étude statistique",`
    <div style="font-size:13px;margin-bottom:10px"><strong>${ctrEsc(o.c.nom)}</strong><br/><span style="color:#64748b">Mensualité actuelle : ${fMoney(o.x.prixHT||0)} HT</span></div>
    <div class="field-row">
      <div class="field"><label>Surcoût de l'option (€ HT / mois)</label><input type="number" min="0" step="0.01" id="os-prix" value="${cstatAttr((o.c.contratStat&&o.c.contratStat.prixStat)||"")}"/></div>
      <div class="field"><label>Démarrage de l'étude</label><input type="date" id="os-date" value="${getToday()}"/></div>
    </div>
    ${optDureeChamp("os-duree")}
    <div style="background:#fffbeb;border:1.5px solid #fcd34d;color:#92400e;border-radius:9px;padding:10px 12px;font-size:12.5px">À ajouter une fois l'étude démarrée. Si le contrat signé ne prévoit pas cette option, faites d'abord signer un avenant.</div>`,
    `<button class="btn-cancel" onclick="closeModal()">Annuler</button>
     <button class="btn-save" style="background:${TH.c1}" onclick="saveOptStat('${clientId}','${docId}')">Ajouter</button>`);
}
function saveOptStat(clientId,docId){
  const o=optStatContrat(clientId,docId); if(!o||o.x.optionStat) return;
  const prix=cstatNb(document.getElementById("os-prix").value), depuis=document.getElementById("os-date").value;
  if(!prix||!depuis){ alert("Indiquez le prix et la date de démarrage."); return; }
  const dureeMois=optDureeLire("os-duree");
  if(dureeMois===null){ alert(OPT_DUREE_ERREUR); return; }
  const fin=dureeMois?ctrAddMonths(depuis,dureeMois):"", ech=ctrEcheance(o.x);
  if(fin&&ech&&fin>ech&&!confirm(`L'option irait jusqu'au ${fDateA(fin)}, après l'échéance du contrat (${fDateA(ech)}). Continuer quand même ?`)) return;
  o.x.optionStat={prixHT:prix,depuis,...(dureeMois?{dureeMois,fin}:{})};
  o.x.prixHT=ctrArrondi(Number(o.x.prixHT||0)+prix);
  logActivity("Option étude statistique ajoutée",`${o.c.nom} — ${ctrEur(prix)} HT/mois${dureeMois?` pendant ${dureeMois} mois`:""}`);
  closeModal();renderPage();
}
function retirerOptStat(clientId,docId){
  const o=optStatContrat(clientId,docId); if(!o||!o.x.optionStat) return;
  if(!confirm(`Retirer l'option étude statistique de ${o.c.nom} ? La mensualité reviendra à ${ctrEur(ctrArrondi(Number(o.x.prixHT||0)-o.x.optionStat.prixHT))} HT.`)) return;
  o.x.prixHT=ctrArrondi(Number(o.x.prixHT||0)-o.x.optionStat.prixHT);
  delete o.x.optionStat;
  logActivity("Option étude statistique retirée",o.c.nom);
  renderPage();
}
