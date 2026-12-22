// Projets et coordonnées d'Alex : une seule source pour les fenêtres (projets, cv, contact) et pour le terminal (donjon).
// Faits tirés du README de chaque dépôt et du portfolio (X0vaH.github.io/data.js) : ne rien ajouter qui n'y est pas.
const GITHUB = "https://github.com/X0vaH";

export const PROFILE = {
  name: "Alex Héroux",
  role: "Étudiant en techniques de l'informatique, développeur web, mobile et logiciel",
  internship: "Je cherche un stage en développement du 31 mars au 25 mai 2027.",
  city: "Saint-Jean-sur-Richelieu, QC",
  languages: "Français et anglais",
  email: "alex.heroux@hotmail.com",
  github: GITHUB,
  cv: "https://x0vah.github.io/assets/CV_Alex_Heroux.pdf",
  skills: {
    Langages: ["Java", "Kotlin", "C#", "PHP", "JavaScript", "Python", "SQL", "HTML / CSS"],
    Outils: ["Laravel", "React", "ASP.NET", "Jetpack Compose", "Electron", "Expo / React Native", "Docker", "Git"],
  },
  // Expérience en informatique seulement ; le reste est dans le PDF.
  experience: [
    ["2025", "Coordonnateur des technologies de l'information, CEC St-Jean (stage d'été)", "Ministère de la Défense nationale"],
    ["2024", "Coordonnateur des technologies de l'information, CEC Bagotville (stage d'été)", "Ministère de la Défense nationale"],
    ["2023", "Stagiaire en informatique (3 mois)", "Ministère de la Défense nationale"],
  ],
  education: [["2020 à 2026", "DEC, Techniques de l'informatique", "Cégep de Saint-Jean-sur-Richelieu"]],
};

// id : nom à taper dans le terminal ; app : appli du bureau où l'essayer ; images : fichiers de src/apps/projets/images/
export const PROJECTS = [
  {
    id: "sheet-happens",
    name: "Sheet Happens",
    kind: "Projet d'équipe au cégep, pour un vrai client",
    text: "Un site qui guide la création d'un personnage de Donjons & Dragons (5e édition), puis sa montée du niveau 1 au niveau 5.",
    points: ["Les règles s'appliquent toutes seules et les choix invalides sont bloqués", "Comptes, et jusqu'à 5 personnages par personne", "Tout démarre avec Docker Compose, derrière Nginx"],
    tech: ["React", "Laravel", "MySQL", "Docker", "Nginx"],
    repo: `${GITHUB}/sheet-happens`,
  },
  {
    id: "harmony",
    name: "Harmony",
    kind: "Projet d'équipe au cégep",
    text: "Une messagerie inspirée de Discord, sur ordinateur et sur téléphone, avec la même API derrière.",
    points: ["Messages privés chiffrés de bout en bout (RSA et AES)", "Temps réel par WebSockets : messages, présence, « en train d'écrire »", "Hors ligne, les messages attendent et partent au retour du réseau"],
    tech: ["Laravel Reverb", "Electron", "React Native", "MySQL", "Redis"],
    repo: `${GITHUB}/harmony`,
  },
  {
    id: "lnh",
    name: "Classement LNH",
    kind: "Cours de développement mobile avancé",
    text: "Une application Android qui affiche le classement de la LNH et le garde à jour en arrière-plan.",
    points: ["Utilisable hors ligne grâce à un cache local", "Synchronisation toutes les 4 heures, avec un avis quand le classement change", "Connexion par jeton et notifications push Firebase"],
    tech: ["Kotlin", "Jetpack Compose", "Room", "WorkManager", "Firebase"],
    repo: `${GITHUB}/ProjetClassementLNH-Android`,
    images: [["lnh-classement.webp", "Le classement des équipes"], ["lnh-connexion.webp", "L'écran de connexion"], ["lnh-notification.webp", "Une notification avec l'action Réessayer"]],
  },
  {
    id: "vulnscan",
    name: "vulnscan",
    kind: "Outil de sécurité",
    text: "Un analyseur qui repère les machines d'un réseau, leurs ports ouverts et les configurations à risque.",
    points: ["Chaque alerte a une gravité et un conseil de correction", "Cherche les failles connues (CVE) sur demande", "Produit un rapport HTML ; réseaux locaux seulement par défaut"],
    tech: ["Python", "asyncio", "Nmap (facultatif)"],
    repo: `${GITHUB}/vulnscan`,
  },
  { id: "jeu-de-dames", name: "Jeu de dames", text: "Dames internationales 10×10 sur Android, avec un moteur testé par JUnit. Porté ici en JavaScript.", tech: ["Java", "Android"], repo: `${GITHUB}/jeu-de-dames`, app: "dames" },
  { id: "donjon-console", name: "Donjon", text: "Un jeu d'exploration en console, avec sauvegarde JSON. Porté ici en JavaScript.", tech: ["C#", ".NET 6"], repo: `${GITHUB}/donjon-console`, app: "donjon" },
  { id: "tirelire", name: "Tirelire → Compte bancaire", text: "La programmation objet en 9 étapes, avec 100 tests MSTest.", tech: ["C#"], repo: `${GITHUB}/tirelire-banque-csharp` },
  { id: "discord-bot", name: "Discord Voice Bot", text: "Un bot qui t'écrit en privé quand quelqu'un rejoint un salon vocal.", tech: ["Python"], repo: `${GITHUB}/discord-voice-bot` },
];
