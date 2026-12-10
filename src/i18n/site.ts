/** Texts of the public website (landing). Kept apart from the app dictionary. */
const fr = {
  nav: { savings: "Épargne", transfers: "Transferts", web: "Espace web", security: "Sécurité", reviews: "Avis", faq: "FAQ", login: "Se connecter", mySpace: "Mon espace" },
  hero: {
    kicker: "Épargne et transferts avec votre compte MoMo",
    title1: "Épargnez à votre rythme.",
    title2: "Envoyez en un instant.",
    text: "Mettez de l'argent de côté, libre ou bloqué jusqu'à la date que vous choisissez, et envoyez de l'argent à vos proches. Tout se fait depuis votre compte MoMo, sur mobile ou sur le web.",
    open: "Ouvrir mon compte",
    already: "Déjà inscrit ? Accédez à votre espace web",
    perks: ["Ouverture gratuite", "Reçus PDF téléchargeables", "Code secret à 4 chiffres"],
  },
  store: { getOn: "Bientôt sur", play: "Google Play", appStore: "l'App Store", soon: "Application mobile bientôt disponible" },
  stats: [
    ["3 minutes", "pour ouvrir votre compte"],
    ["24 h/24", "retrait de l'épargne libre"],
    ["3 tentatives", "d'envoi automatiques, puis remboursement"],
    ["1 reçu PDF", "pour chaque opération"],
  ],
  features: {
    kicker: "Fonctionnalités",
    title: "Deux besoins, une seule app",
    text: "Garder de l'argent de côté et en envoyer : MyWallet fait les deux, avec votre numéro MoMo.",
    items: [
      ["Épargne libre", "Votre fonds d'urgence, disponible à tout moment. Retrait vers votre numéro MoMo."],
      ["Épargne bloquée", "Fixez une date de déblocage et un objectif. Votre argent est protégé de vos envies."],
      ["Transferts automatiques", "Vous payez, MyWallet envoie au destinataire. En cas d'échec, vous êtes remboursé."],
      ["Reçus et relevés", "Chaque opération a son reçu PDF. Exportez vos relevés en PDF ou en Excel."],
    ],
  },
  savings: {
    kicker: "Épargne",
    title: "Libre ou bloquée : vous choisissez",
    text: "Ouvrez autant de poches d'épargne que vous voulez, chacune avec son style, son objectif et, si vous le souhaitez, un versement automatique.",
    libre: ["Épargne libre", "Pour les imprévus", ["Retrait à tout moment", "Versements quand vous voulez", "Idéal pour un fonds d'urgence"]],
    bloquee: ["Épargne bloquée", "Pour un projet", ["Retrait à la date choisie", "Objectif et barre de progression", "Idéal pour la rentrée, un loyer, un projet"]],
    sim: { title: "Simulez votre épargne", monthly: "Je mets de côté chaque mois", during: "Pendant", months: "mois", result: "Vous aurez mis de côté", note: "Montant versé, hors frais éventuels." },
  },
  transfers: {
    kicker: "Transferts",
    title: "Envoyez à un proche, MyWallet fait le reste",
    text: "Saisissez le numéro et le montant, validez sur votre téléphone. Le transfert part tout seul vers le compte MoMo du destinataire.",
    steps: [
      ["Vous validez le paiement", "Une demande arrive sur votre téléphone, vous confirmez avec votre code MoMo."],
      ["MyWallet envoie au destinataire", "Dès que votre paiement est confirmé, l'envoi part automatiquement."],
      ["En cas d'échec, vous êtes remboursé", "3 tentatives d'envoi. Si aucune ne passe, l'argent revient sur votre numéro."],
    ],
    statuses: ["Réussi", "En attente", "Échoué", "Expiré", "Remboursé"],
  },
  how: {
    kicker: "Comment ça marche",
    title: "Prêt en 3 minutes",
    steps: [
      ["Créez votre compte", "Votre numéro MoMo, un code SMS, un code secret. C'est tout."],
      ["Choisissez votre épargne", "Libre ou bloquée jusqu'à une date, avec un objectif et un versement automatique si vous le souhaitez."],
      ["Validez sur votre téléphone", "Chaque paiement se confirme avec votre code MoMo. Vous recevez votre reçu aussitôt."],
    ],
  },
  web: {
    kicker: "Espace web",
    title: "Votre épargne aussi sur ordinateur",
    text: "Connectez-vous avec votre numéro et votre code secret pour suivre vos épargnes, télécharger vos reçus et exporter vos relevés depuis un grand écran.",
    points: ["Le même compte que sur l'app", "Relevés PDF et Excel en un clic", "Solde masqué tant que vous n'avez pas saisi votre code"],
    cta: "Se connecter à mon espace",
  },
  security: {
    kicker: "Sécurité",
    title: "Votre argent est protégé à chaque étape",
    items: [
      ["Code secret à 4 chiffres", "Le même code pour vous connecter, afficher votre solde et valider vos envois."],
      ["Identité vérifiée", "Chaque compte est vérifié avant le premier envoi."],
      ["Validation MoMo", "Aucun paiement sans votre confirmation sur votre téléphone."],
      ["Remboursement automatique", "Si un envoi échoue, l'argent revient sur votre numéro."],
    ],
  },
  reviews: {
    kicker: "Ils utilisent MyWallet",
    title: "Ce qu'en disent nos utilisateurs",
    items: [
      ["Je mets 5 000 XAF de côté chaque semaine pour la rentrée des enfants. L'épargne bloquée m'évite de tout dépenser au marché.", "[Prénom N.]", "Commerçante, Douala"],
      ["J'envoie de l'argent à ma mère au village chaque mois. Je reçois le reçu tout de suite, et une fois où ça n'est pas passé, j'ai été remboursé.", "[Prénom N.]", "Enseignant, Yaoundé"],
      ["Mon fonds d'urgence est en épargne libre. Je peux le retirer quand je veux, mais je ne le vois plus comme de l'argent à dépenser.", "[Prénom N.]", "Moto-taximan, Bafoussam"],
    ],
  },
  faq: {
    kicker: "Questions fréquentes",
    title: "Vous vous demandez…",
    items: [
      ["Ai-je besoin d'un compte bancaire ?", "Non. Il suffit d'un numéro MoMo actif. Tous les dépôts et retraits passent par ce compte."],
      ["Puis-je retirer mon épargne bloquée avant la date ?", "Non : c'est le principe de l'épargne bloquée. Si vous voulez pouvoir retirer à tout moment, choisissez l'épargne libre."],
      ["Puis-je utiliser MyWallet sur ordinateur ?", "Oui. Cliquez sur « Se connecter » en haut de cette page et entrez votre numéro et votre code secret. C'est le même compte que sur l'app."],
      ["Combien coûte MyWallet ?", "L'ouverture du compte est gratuite. Les frais éventuels sont toujours affichés avant que vous validiez une opération. [GRILLE DE FRAIS]"],
      ["Que se passe-t-il si un envoi échoue ?", "MyWallet retente l'envoi jusqu'à 3 fois. S'il échoue toujours, vous êtes remboursé automatiquement sur votre numéro."],
      ["Qui garde mon argent ?", "Les fonds sont conservés par [ÉTABLISSEMENT AGRÉÉ PARTENAIRE], agréé par la COBAC."],
    ],
  },
  cta: { title: "Commencez à épargner dès aujourd'hui", text: "Créez votre compte en 3 minutes ou connectez-vous à votre espace web.", open: "Ouvrir mon compte", login: "Se connecter à mon espace" },
  footer: {
    tagline: "L'app d'épargne et de transfert qui fonctionne avec votre compte MoMo.",
    product: "Produit",
    company: "Entreprise",
    legal: "Légal",
    links: { about: "Mentions légales", contact: "Contact et réclamations", security: "Sécurité", terms: "Conditions d'utilisation", privacy: "Confidentialité", cookies: "Cookies", aml: "Lutte anti-blanchiment", fees: "Tarifs et plafonds", allLegal: "Tous les documents" },
    copy: "© 2026 MyWallet · Douala, Cameroun",
    marks: "MoMo est une marque de MTN. Google Play est une marque de Google LLC. App Store est une marque d'Apple Inc.",
  },
};

export type SiteDict = typeof fr;

const en: SiteDict = {
  nav: { savings: "Savings", transfers: "Transfers", web: "Web space", security: "Security", reviews: "Reviews", faq: "FAQ", login: "Sign in", mySpace: "My space" },
  hero: {
    kicker: "Savings and transfers with your MoMo account",
    title1: "Save at your own pace.",
    title2: "Send in an instant.",
    text: "Put money aside, free or locked until the date you choose, and send money to your loved ones. Everything runs on your MoMo account, on mobile or on the web.",
    open: "Open my account",
    already: "Already registered? Go to your web space",
    perks: ["Free to open", "Downloadable PDF receipts", "4-digit secret code"],
  },
  store: { getOn: "Soon on", play: "Google Play", appStore: "the App Store", soon: "Mobile app coming soon" },
  stats: [
    ["3 minutes", "to open your account"],
    ["24/7", "withdrawals from free savings"],
    ["3 attempts", "automatic sends, then refund"],
    ["1 PDF receipt", "for every operation"],
  ],
  features: {
    kicker: "Features",
    title: "Two needs, one app",
    text: "Putting money aside and sending it: MyWallet does both, with your MoMo number.",
    items: [
      ["Free savings", "Your emergency fund, available anytime. Withdraw to your MoMo number."],
      ["Locked savings", "Set an unlock date and a goal. Your money is protected from impulse spending."],
      ["Automatic transfers", "You pay, MyWallet sends to the recipient. If it fails, you are refunded."],
      ["Receipts and statements", "Every operation has its PDF receipt. Export your statements as PDF or Excel."],
    ],
  },
  savings: {
    kicker: "Savings",
    title: "Free or locked: you choose",
    text: "Open as many savings pots as you like, each with its own style, goal and, if you wish, an automatic deposit.",
    libre: ["Free savings", "For the unexpected", ["Withdraw anytime", "Deposit whenever you want", "Ideal for an emergency fund"]],
    bloquee: ["Locked savings", "For a project", ["Withdraw on the chosen date", "Goal and progress bar", "Ideal for school fees, rent, a project"]],
    sim: { title: "Simulate your savings", monthly: "I put aside every month", during: "For", months: "months", result: "You will have put aside", note: "Amount deposited, before any fees." },
  },
  transfers: {
    kicker: "Transfers",
    title: "Send to a loved one, MyWallet does the rest",
    text: "Enter the number and amount, approve on your phone. The transfer goes automatically to the recipient's MoMo account.",
    steps: [
      ["You approve the payment", "A request arrives on your phone, you confirm with your MoMo code."],
      ["MyWallet sends to the recipient", "As soon as your payment is confirmed, the transfer leaves automatically."],
      ["If it fails, you are refunded", "3 send attempts. If none goes through, the money comes back to your number."],
    ],
    statuses: ["Successful", "Pending", "Failed", "Expired", "Refunded"],
  },
  how: {
    kicker: "How it works",
    title: "Ready in 3 minutes",
    steps: [
      ["Create your account", "Your MoMo number, an SMS code, a secret code. That's it."],
      ["Choose your savings", "Free or locked until a date, with a goal and an automatic deposit if you wish."],
      ["Approve on your phone", "Every payment is confirmed with your MoMo code. You get your receipt right away."],
    ],
  },
  web: {
    kicker: "Web space",
    title: "Your savings on your computer too",
    text: "Sign in with your number and secret code to follow your savings, download receipts and export statements on a big screen.",
    points: ["The same account as the app", "PDF and Excel statements in one click", "Balance hidden until you enter your code"],
    cta: "Sign in to my space",
  },
  security: {
    kicker: "Security",
    title: "Your money is protected at every step",
    items: [
      ["4-digit secret code", "The same code to sign in, show your balance and approve transfers."],
      ["Verified identity", "Every account is verified before the first transfer."],
      ["MoMo approval", "No payment without your confirmation on your phone."],
      ["Automatic refund", "If a transfer fails, the money comes back to your number."],
    ],
  },
  reviews: {
    kicker: "They use MyWallet",
    title: "What our users say",
    items: [
      ["I put 5,000 XAF aside every week for the children's school year. Locked savings stop me from spending it all at the market.", "[First name L.]", "Trader, Douala"],
      ["I send money to my mother in the village every month. I get the receipt right away, and the one time it failed, I was refunded.", "[First name L.]", "Teacher, Yaoundé"],
      ["My emergency fund is in free savings. I can withdraw it anytime, but I no longer see it as money to spend.", "[First name L.]", "Motorbike taxi driver, Bafoussam"],
    ],
  },
  faq: {
    kicker: "FAQ",
    title: "You may be wondering…",
    items: [
      ["Do I need a bank account?", "No. An active MoMo number is enough. All deposits and withdrawals go through that account."],
      ["Can I withdraw locked savings before the date?", "No: that is the point of locked savings. If you want to withdraw anytime, choose free savings."],
      ["Can I use MyWallet on a computer?", "Yes. Click \"Sign in\" at the top of this page and enter your number and secret code. It is the same account as the app."],
      ["How much does MyWallet cost?", "Opening an account is free. Any fees are always shown before you approve an operation. [FEE SCHEDULE]"],
      ["What happens if a transfer fails?", "MyWallet retries up to 3 times. If it still fails, you are refunded automatically to your number."],
      ["Who holds my money?", "Funds are held by [LICENSED PARTNER INSTITUTION], licensed by COBAC."],
    ],
  },
  cta: { title: "Start saving today", text: "Create your account in 3 minutes or sign in to your web space.", open: "Open my account", login: "Sign in to my space" },
  footer: {
    tagline: "The savings and transfer app that works with your MoMo account.",
    product: "Product",
    company: "Company",
    legal: "Legal",
    links: { about: "Legal notice", contact: "Contact and complaints", security: "Security", terms: "Terms of use", privacy: "Privacy", cookies: "Cookies", aml: "Anti-money laundering", fees: "Fees and limits", allLegal: "All documents" },
    copy: "© 2026 MyWallet · Douala, Cameroon",
    marks: "MoMo is a trademark of MTN. Google Play is a trademark of Google LLC. App Store is a trademark of Apple Inc.",
  },
};

export const site = { fr, en };
