import { useState, useMemo, useEffect, useRef } from "react";
import { storage } from "./lib/storage";

// ---------- DATA ----------

const STATS_META = [
  { key: "technique", label: "Technique", color: "#5B8FB9", desc: "Ta maîtrise de l'instrument, du chant ou de la prod. Plus elle est haute, plus tu as de chances de placer un hit chaque saison (jusqu'à 30% à 100 de Technique)." },
  { key: "creativite", label: "Créativité", color: "#B8791F", desc: "L'originalité et la profondeur de ce que tu crées. Le critère qui pèse le plus dans la Note." },
  { key: "authenticite", label: "Authenticité", color: "#B54B3F", desc: "Ta crédibilité aux yeux du public et de la scène — le sentiment que tu restes toi-même." },
  { key: "reseau", label: "Réseau", color: "#7A9E7E", desc: "Tes contacts dans l'industrie : labels, producteurs, autres artistes. Ça ouvre des portes." },
  { key: "fanbase", label: "Fanbase", color: "#7C5FC4", desc: "La taille et la fidélité de ton public." },
  { key: "image", label: "Image", color: "#D9C55A", desc: "Ta perception médiatique, ton attrait grand public et marketing." },
];

const BACKGROUNDS = [
  {
    id: "novice",
    name: "Autodidacte",
    tagline: "Tu as tout appris seul, sur YouTube et à l'oreille.",
    base: { technique: 35, creativite: 70, authenticite: 75, reseau: 20, fanbase: 10, image: 40 },
  },
  {
    id: "famille",
    name: "Famille de musiciens",
    tagline: "Le métier, tu l'as dans le sang. Et une réputation à porter.",
    base: { technique: 65, creativite: 55, authenticite: 45, reseau: 60, fanbase: 15, image: 50 },
  },
  {
    id: "rue",
    name: "Autoproduit / rue",
    tagline: "Freestyles, sons enregistrés dans une chambre, premier public conquis un par un.",
    base: { technique: 30, creativite: 55, authenticite: 80, reseau: 25, fanbase: 30, image: 35 },
  },
  {
    id: "conservatoire",
    name: "Conservatoire",
    tagline: "Solfège, harmonie, des années de rigueur technique.",
    base: { technique: 85, creativite: 42, authenticite: 35, reseau: 40, fanbase: 5, image: 45 },
  },
];

const GENRES = [
  { id: "rap", name: "Rap", mod: { authenticite: 10, fanbase: 5, image: -5 } },
  { id: "variete", name: "Variété / Pop", mod: { image: 10, authenticite: -5, reseau: 5 } },
  { id: "electro", name: "Électro", mod: { technique: 10, reseau: 5, authenticite: -5 } },
  { id: "rock", name: "Rock", mod: { creativite: 10, image: -5, fanbase: 5 } },
];

const MALE_NAMES = [
  "Nathan", "Kevin", "Yanis", "Mattéo", "Enzo", "Lucas", "Amadou", "Moussa",
  "Karim", "Bilal", "Théo", "Rayan", "Noah", "Gabriel", "Malik", "Idris",
  "Sacha", "Adam", "Ilyes", "Hugo", "Léo", "Tom", "Nolan", "Ethan",
  "Liam", "Samuel", "Nasser", "Yassine", "Souleymane", "Ibrahim", "Cheikh", "Ousmane",
  "Abdoulaye", "Mamadou", "Djibril", "Kylian", "Mohamed", "Adama", "Younes", "Anas",
  "Wassim", "Elias", "Maxime", "Antoine", "Baptiste", "Romain", "Julien", "Alexandre",
  "Victor", "Arthur", "Clément", "Louis", "Paul", "Axel", "Dylan", "Jordan",
  "Tiago", "Diego", "Marco", "Jules", "Timéo", "Gaspard",
  "Marcus", "James", "Daniel", "Michael", "David", "Chris", "Ryan", "Jayden",
  "Malachi", "Xavier", "Omar", "Hassan", "Tariq", "Rashid", "Amir", "Zayn",
  "Kofi", "Kwame", "Sipho", "Themba", "Junior", "Andre", "Leandro", "Rafael",
  "Bruno", "Rodrigo", "Mateus", "Thiago", "Santiago", "Mateo", "Alejandro", "Javier",
  "Pablo", "Carlos", "Luca", "Matteo", "Alessandro", "Giovanni", "Fabio", "Dimitri",
  "Nikolai", "Ivan", "Sergei", "Viktor", "Milan", "Luka", "Stefan", "Kenji",
  "Haruto", "Ren", "Sora", "Jin", "Minho", "Daichi", "Wei", "Jian",
  "Aarav", "Rohan", "Vikram", "Arjun", "Sanjay",
];

const FEMALE_NAMES = [
  "Léa", "Chloé", "Inès", "Sofia", "Amina", "Fatou", "Nour", "Zoé",
  "Camille", "Lina", "Maya", "Awa", "Yasmine", "Manon", "Aïcha", "Léna",
  "Jade", "Nina", "Sarah", "Rania", "Emma", "Louise", "Alice", "Juliette",
  "Clara", "Anaïs", "Salma", "Kenza", "Imane", "Sara", "Mariam", "Aminata",
  "Khadija", "Fatima", "Assia", "Lou", "Rose", "Margaux", "Eva", "Lucie",
  "Charlotte", "Océane", "Mélissa", "Laura", "Élise", "Justine", "Agathe", "Romane",
  "Marion", "Pauline", "Fanny", "Coumba", "Bintou", "Safiya",
  "Olivia", "Sophia", "Isabella", "Mia", "Amara", "Zara", "Layla", "Noor",
  "Aaliyah", "Destiny", "Jasmine", "Priya", "Anika", "Meera", "Ananya", "Valentina",
  "Camila", "Gabriela", "Lucia", "Ines", "Carmen", "Elena", "Bianca", "Giulia",
  "Chiara", "Francesca", "Alessia", "Anastasia", "Katarina", "Milena", "Nadia", "Yuki",
  "Sakura", "Hana", "Aiko", "Mei", "Xin", "Ling", "Yara", "Farida",
  "Samira", "Leila", "Dalia", "Nyla", "Imani", "Simone", "Naomi", "Selena",
  "Adriana", "Renata",
];

function randomArtistName(gender) {
  const pool = gender === "f" ? FEMALE_NAMES : MALE_NAMES;
  return pool[Math.floor(Math.random() * pool.length)];
}

const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));

function drawRoundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      lines.push(line.trim());
      line = words[i] + " ";
    } else {
      line = testLine;
    }
  }
  lines.push(line.trim());
  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((l, i) => ctx.fillText(l, x, startY + i * lineHeight));
}

// Safety cap so an endless "continuer" streak can't loop forever — well past a realistic career.
const MAX_SEASON_INDEX = 24; // roughly up to ~85-90 years old

// Season slots — 10 age windows, each with several variants drawn at random per playthrough
const SEASON_SLOTS = [
  {
    age: "16-17",
    variants: [
      {
        title: "Les premiers sons",
        text: "Tu postes tes premiers morceaux en ligne. Personne ne t'attend, mais quelqu'un va forcément écouter.",
        choices: [
          { label: "Sortir un titre brut, sans filtre", effects: { authenticite: 14, image: -1, fanbase: 5 }, outcome: "Le son divise, mais ceux qui accrochent en parlent vraiment." },
          { label: "Peaufiner la prod pendant des mois", effects: { technique: 14, creativite: 5, fanbase: -1 }, outcome: "Le résultat est propre, mais tu as mis du temps à sortir quoi que ce soit." },
          { label: "Multiplier les petits freestyles/covers", effects: { reseau: 9, fanbase: 8, creativite: -1 }, outcome: "Tu te fais un nom local, sans encore avoir de vrai projet." },
        ],
      },
      {
        title: "Le prof qui y croit",
        text: "Un prof de musique, ou un artiste du coin, repère ce que tu fais et te propose de t'accompagner.",
        choices: [
          { label: "Accepter, apprendre les bases sérieusement", effects: { technique: 16, creativite: -2, authenticite: -1 }, outcome: "Tu progresses vite, mais ton son ressemble un peu au sien." },
          { label: "Refuser, continuer seul à ta manière", effects: { authenticite: 12, technique: -2, reseau: -1 }, outcome: "Ton univers reste brut et personnel, sans filet." },
          { label: "Prendre ses conseils sans t'y enfermer", effects: { technique: 7, creativite: 5 }, outcome: "Tu gardes le meilleur des deux mondes, sans trancher vraiment." },
        ],
      },
      {
        title: "Le clip filmé avec les potes",
        text: "Un clip tourné sans budget, avec les moyens du bord, part en ligne presque par hasard.",
        choices: [
          { label: "Enchaîner vite avec un deuxième clip pour surfer dessus", effects: { fanbase: 12, technique: -2, image: 6 }, outcome: "Le momentum est là. La qualité, elle, suit difficilement le rythme." },
          { label: "Prendre le temps de bien faire le suivant", effects: { creativite: 8, fanbase: -2 }, outcome: "L'attente déçoit un peu, mais le résultat est plus abouti." },
          { label: "Rester sur ce seul coup d'éclat, ne pas forcer", effects: { authenticite: 7, fanbase: -1 }, outcome: "Un joli souvenir, sans suite immédiate." },
        ],
      },
      {
        title: "Le rejet familial",
        text: "Chez toi, la musique n'est pas vue comme un vrai métier. Les tensions montent à chaque repas de famille.",
        choices: [
          { label: "Tenir bon, prouver par les résultats", effects: { authenticite: 10, creativite: 3, image: -1 }, outcome: "Le silence à table pèse, mais ta direction ne change pas." },
          { label: "Chercher un compromis, garder un pied dans les études", effects: { technique: 5, reseau: 3, creativite: -1 }, outcome: "La pression familiale redescend, au prix d'un peu de temps en moins pour la musique." },
          { label: "Couper court aux débats, avancer sans en parler", effects: { authenticite: 5, reseau: -1 }, outcome: "Moins de conflits ouverts, mais un silence qui s'installe durablement." },
        ],
      },
      {
        title: "La première scène ouverte",
        text: "Un bar du coin organise une scène ouverte. C'est ta toute première fois devant un vrai public.",
        choices: [
          { label: "Jouer un titre risqué, sortir des sentiers battus", effects: { creativite: 8, authenticite: 7, image: -1 }, outcome: "Le public est surpris, partagé, mais personne n'oublie ce passage." },
          { label: "Jouer la valeur sûre, un titre qui plaît toujours", effects: { fanbase: 8, image: 4, creativite: -1 }, outcome: "La salle répond bien. Rien de mémorable non plus." },
          { label: "Improviser complètement sur scène", effects: { technique: -2, authenticite: 10 }, outcome: "Le moment est brut, imparfait, mais totalement sincère." },
        ],
      },
    ],
  },
  {
    age: "18-19",
    variants: [
      {
        title: "Le premier vrai projet",
        text: "Tu as assez de titres pour une mixtape ou un EP. La question : comment le sortir.",
        choices: [
          { label: "Autoproduction totale", effects: { authenticite: 14, reseau: -2, fanbase: 6 }, outcome: "Zéro compromis. Zéro promo aussi." },
          { label: "Chercher un petit label indépendant", effects: { reseau: 12, technique: 5, authenticite: -2 }, outcome: "Un label te fait confiance. En échange, il a son mot à dire." },
          { label: "Miser sur un featuring avec un artiste plus connu", effects: { fanbase: 13, reseau: 8, authenticite: -2 }, outcome: "Le feat t'ouvre des portes, mais certains te traitent d'opportuniste." },
        ],
      },
      {
        title: "Le concours",
        text: "Un tremplin local, ou un télé-crochet, ouvre ses candidatures. Ça pourrait tout accélérer.",
        choices: [
          { label: "Tenter le télé-crochet grand public", effects: { image: 16, fanbase: 8, authenticite: -3 }, outcome: "Tu gagnes en visibilité. Le milieu underground te regarde de travers." },
          { label: "Viser un tremplin plus confidentiel et pointu", effects: { reseau: 9, authenticite: 7, image: -1 }, outcome: "Peu de monde t'a vu, mais les bonnes personnes oui." },
          { label: "Ignorer les concours, sortir un projet à la place", effects: { creativite: 10, fanbase: 3 }, outcome: "Tu avances à ton rythme, sans raccourci." },
        ],
      },
      {
        title: "Le stage chez un producteur reconnu",
        text: "Un producteur installé te propose de l'assister en studio pendant plusieurs mois.",
        choices: [
          { label: "Accepter, apprendre en observant un pro", effects: { technique: 14, reseau: 6, creativite: -1 }, outcome: "Tu absorbes des méthodes précieuses, en laissant un peu ton style de côté." },
          { label: "Refuser, continuer à produire seul", effects: { creativite: 8, technique: -1 }, outcome: "Ton univers reste entièrement le tien, au prix de quelques années d'avance perdues." },
          { label: "Accepter à temps partiel, garder de la place pour ton projet", effects: { technique: 5, reseau: 3, creativite: 2 }, outcome: "Un équilibre exigeant, mais qui paie sur la durée." },
        ],
      },
      {
        title: "Le sample jamais clairé",
        text: "Tu réalises trop tard qu'un de tes premiers morceaux utilise un sample jamais autorisé.",
        choices: [
          { label: "Retirer le morceau avant que ça remonte", effects: { fanbase: -2, image: 4 }, outcome: "Le risque est écarté. Un titre qui comptait pour ton public disparaît aussi." },
          { label: "Le laisser en ligne, espérer que ça passe", effects: { fanbase: 3, authenticite: -2 }, outcome: "Rien ne se passe cette fois. Le risque, lui, reste entier." },
          { label: "Contacter l'ayant droit pour régulariser", effects: { reseau: 5, image: 4, fanbase: -1 }, outcome: "La situation s'assainit, contre un peu de temps et d'argent." },
        ],
      },
      {
        title: "L'ami qui devient rival",
        text: "Un proche de la même scène que toi commence à percer plus vite, et la relation se tend.",
        choices: [
          { label: "En faire une émulation positive, bosser plus dur", effects: { technique: 7, creativite: 5 }, outcome: "La rivalité te pousse vers le haut, sans casser l'amitié." },
          { label: "Prendre ses distances, éviter la comparaison", effects: { authenticite: 5, reseau: -2 }, outcome: "Moins de tension au quotidien, mais un lien qui s'effrite." },
          { label: "En parler ouvertement avec lui", effects: { reseau: 6, authenticite: 3 }, outcome: "La conversation est inconfortable, mais la relation en ressort plus solide." },
        ],
      },
    ],
  },
  {
    age: "20-21",
    variants: [
      {
        title: "Le premier vrai public",
        text: "Un de tes titres commence à tourner. Il faut décider comment tenir ce moment.",
        choices: [
          { label: "Tourner en petites salles, construire lentement", effects: { fanbase: 10, authenticite: 10, image: -1 }, outcome: "Un public fidèle se forme, concert après concert." },
          { label: "Tout miser sur les réseaux et le clip", effects: { image: 16, fanbase: 8, authenticite: -2 }, outcome: "Les vues explosent. La crédibilité scène, un peu moins." },
          { label: "Refuser de capitaliser, sortir un projet plus exigeant", effects: { creativite: 13, technique: 7, fanbase: -2 }, outcome: "Le projet impressionne la critique, déçoit une partie du public." },
        ],
      },
      {
        title: "Le clip qui coûte cher",
        text: "Tu as des économies. Un réalisateur te propose un clip ambitieux, mais ça engloutirait presque tout.",
        choices: [
          { label: "Tout investir dans le clip", effects: { image: 16, fanbase: 6, reseau: -2 }, outcome: "Le clip impressionne, mais tu repars de zéro financièrement." },
          { label: "Faire quelque chose de plus modeste toi-même", effects: { authenticite: 8, creativite: 5, image: -1 }, outcome: "Moins spectaculaire, mais ça te ressemble davantage." },
          { label: "Garder l'argent, sortir sans clip", effects: { reseau: 5, fanbase: -2 }, outcome: "Prudent, mais le morceau passe presque inaperçu." },
        ],
      },
      {
        title: "La bourse d'aide aux jeunes artistes",
        text: "Une bourse existe pour les artistes émergents. Le dossier est lourd, mais l'aide serait bienvenue.",
        choices: [
          { label: "Monter le dossier sérieusement, jouer le jeu institutionnel", effects: { reseau: 9, image: 6, authenticite: -2 }, outcome: "L'aide débloque de vraies marges de manœuvre, au prix d'un peu de paperasse assumée." },
          { label: "Refuser par principe, rester hors des cases", effects: { authenticite: 10, reseau: -2 }, outcome: "Tu restes entièrement libre, sans ce coup de pouce financier." },
          { label: "Déléguer la paperasse à quelqu'un d'autre", effects: { creativite: 5, reseau: 3 }, outcome: "Tu gardes ton énergie pour la musique, sans tout gérer seul." },
        ],
      },
      {
        title: "Le passage radio",
        text: "Une radio locale veut diffuser ton titre, à condition d'en couper certains passages.",
        choices: [
          { label: "Accepter les coupes, viser la diffusion", effects: { image: 12, fanbase: 6, authenticite: -2 }, outcome: "Le titre tourne enfin sur les ondes, dans une version qui n'est plus tout à fait la tienne." },
          { label: "Refuser, garder le morceau intact", effects: { authenticite: 8, image: -1 }, outcome: "Le titre reste fidèle à lui-même, sans passer sur les ondes." },
          { label: "Proposer une version alternative toi-même", effects: { creativite: 5, image: 4 }, outcome: "Un compromis qui te laisse la main sur le résultat final." },
        ],
      },
      {
        title: "La tournée des bars",
        text: "Un tourneur te propose une série de petites dates payées dans des bars, loin de chez toi.",
        choices: [
          { label: "Accepter toute la tournée, quitte à t'épuiser", effects: { fanbase: 10, technique: -2, reseau: 5 }, outcome: "Ton nom circule dans de nouvelles villes, au prix de nuits courtes." },
          { label: "Sélectionner seulement quelques dates", effects: { fanbase: 5, technique: 4 }, outcome: "Une tournée plus légère, moins de fatigue accumulée." },
          { label: "Décliner, rester concentré sur le studio", effects: { creativite: 6, fanbase: -2 }, outcome: "Le prochain projet avance plus vite. La scène, elle, attendra." },
        ],
      },
    ],
  },
  {
    age: "22-23",
    variants: [
      {
        title: "L'offre de label",
        text: "Une maison de disques propose un contrat. Les termes ne sont pas neutres.",
        choices: [
          { label: "Signer, quitte à perdre du contrôle artistique", effects: { reseau: 15, image: 12, authenticite: -4 }, outcome: "Les moyens changent tout. La liberté, un peu moins." },
          { label: "Négocier un deal limité, garder les droits", effects: { reseau: 8, authenticite: 5, fanbase: 3 }, outcome: "Moins d'argent sur la table, mais tu restes maître de ton son." },
          { label: "Refuser et rester indépendant", effects: { authenticite: 17, reseau: -3, fanbase: 5 }, outcome: "Le milieu respecte le choix. Le porte-monnaie, moins." },
        ],
      },
      {
        title: "Le manager opportuniste",
        text: "Un manager veut te représenter. Ses méthodes sont efficaces, mais sa commission est énorme.",
        choices: [
          { label: "Signer avec lui, foncer", effects: { reseau: 14, fanbase: 6, authenticite: -2 }, outcome: "Les opportunités pleuvent. Tu gardes de moins en moins pour toi." },
          { label: "Négocier ses conditions avant de signer", effects: { reseau: 8, image: 6 }, outcome: "L'accord est plus sain, mais il en garde une rancune tenace." },
          { label: "Le refuser, gérer toi-même ta carrière", effects: { authenticite: 10, reseau: -2, technique: 4 }, outcome: "Plus de travail administratif, mais aucune dépendance." },
        ],
      },
      {
        title: "Le titre qui explose sans prévenir",
        text: "Un morceau posté presque en passant décolle d'un coup, sans campagne ni prévision.",
        choices: [
          { label: "Sortir un projet complet dans la foulée, vite", effects: { fanbase: 13, technique: -2 }, outcome: "Tu profites de l'élan, quitte à sacrifier un peu de finition." },
          { label: "Prendre le temps de capitaliser intelligemment", effects: { reseau: 9, fanbase: 3 }, outcome: "Le momentum s'étire dans la durée plutôt que de retomber d'un coup." },
          { label: "Ne rien changer à ta façon de faire", effects: { authenticite: 10, fanbase: -2 }, outcome: "Le succès ne te transforme pas. Il ne se répète pas non plus tout de suite." },
        ],
      },
      {
        title: "Le co-writing imposé",
        text: "Le label veut associer des auteurs professionnels à ton prochain morceau, pour maximiser ses chances.",
        choices: [
          { label: "Accepter, apprendre de leur expérience", effects: { technique: 9, reseau: 5, authenticite: -2 }, outcome: "Le morceau est plus carré. Il te ressemble un peu moins." },
          { label: "Refuser, écrire seul comme toujours", effects: { authenticite: 10, reseau: -2 }, outcome: "Le morceau reste entièrement toi, sans filet commercial." },
          { label: "Accepter mais garder le dernier mot sur le texte", effects: { technique: 5, authenticite: 2 }, outcome: "Un compromis qui préserve l'essentiel de ta voix." },
        ],
      },
      {
        title: "La guerre des plateformes",
        text: "Une plateforme de streaming propose une exclusivité temporaire contre une belle avance.",
        choices: [
          { label: "Accepter l'exclusivité, prendre l'argent", effects: { reseau: 8, fanbase: -2, image: 6 }, outcome: "Le chèque est confortable. Une partie de ton public ne peut plus t'écouter facilement." },
          { label: "Refuser, rester disponible partout", effects: { fanbase: 6, reseau: -1 }, outcome: "Ton public garde un accès simple, sans bonus financier immédiat." },
          { label: "Négocier une exclusivité très courte", effects: { reseau: 5, image: 4, fanbase: -1 }, outcome: "Un compromis limité dans le temps, qui ne fâche presque personne." },
        ],
      },
    ],
  },
  {
    age: "24-25",
    variants: [
      {
        title: "Le clash",
        text: "Un autre artiste te vise publiquement — dans un texte, une story, une interview.",
        choices: [
          { label: "Répondre frontalement, sur un titre", effects: { fanbase: 13, image: -1, authenticite: 8 }, outcome: "Le clash fait du bruit. Tu gagnes en exposition, et en ennemis." },
          { label: "Ignorer et rester concentré sur ton travail", effects: { image: 10, authenticite: 5, fanbase: -2 }, outcome: "Certains saluent la classe, d'autres y voient de la faiblesse." },
          { label: "Désamorcer en coulisses, régler ça en privé", effects: { reseau: 9, image: 6 }, outcome: "Pas de scandale. Pas de moment marquant non plus." },
        ],
      },
      {
        title: "La collab inattendue",
        text: "Un artiste d'un genre totalement différent du tien te propose un morceau ensemble.",
        choices: [
          { label: "Foncer, sortir de ta zone de confort", effects: { fanbase: 12, creativite: 8, authenticite: -2 }, outcome: "Le morceau surprend, touche un public que tu n'avais jamais eu." },
          { label: "Décliner, rester fidèle à ton univers", effects: { authenticite: 10, fanbase: -1 }, outcome: "Ton public historique apprécie la cohérence." },
          { label: "Proposer une version qui reste proche de ton style", effects: { creativite: 5, reseau: 6 }, outcome: "Un compromis honnête, sans grand risque ni grand éclat." },
        ],
      },
      {
        title: "Le sponsor qui frappe à la porte",
        text: "Une marque veut associer son nom au tien pour une campagne publicitaire bien payée.",
        choices: [
          { label: "Accepter le partenariat, l'argent est confortable", effects: { image: 12, reseau: 6, authenticite: -3 }, outcome: "Le confort financier a un prix : une partie du public y voit une trahison." },
          { label: "Refuser, ça ne colle pas à ton image", effects: { authenticite: 10, reseau: -1 }, outcome: "Ton image reste nette. L'opportunité financière, elle, s'efface." },
          { label: "Négocier un partenariat plus discret et cohérent", effects: { image: 6, authenticite: -1, reseau: 5 }, outcome: "Un compromis raisonnable, sans faire trop de bruit." },
        ],
      },
      {
        title: "Le scandale du featuring",
        text: "Un artiste avec qui tu as collaboré récemment se retrouve au cœur d'une polémique publique.",
        choices: [
          { label: "Prendre ses distances publiquement", effects: { image: 8, reseau: -2 }, outcome: "Ton image reste protégée. La relation avec lui ne survit pas." },
          { label: "Rester silencieux, ne rien commenter", effects: { image: -1 }, outcome: "Le silence évite d'attiser les choses, sans totalement t'en protéger." },
          { label: "Le soutenir publiquement, assumer le lien", effects: { authenticite: 8, image: -2 }, outcome: "La loyauté est saluée par certains, coûteuse en image auprès d'autres." },
        ],
      },
      {
        title: "Le procès d'un ex-associé",
        text: "Un ancien collaborateur estime ne jamais avoir été payé correctement et menace de porter plainte.",
        choices: [
          { label: "Régler à l'amiable, rapidement", effects: { reseau: 3, image: 4 }, outcome: "L'affaire se referme vite, contre un chèque discret." },
          { label: "Contester, aller devant la justice", effects: { authenticite: -1, image: -2, reseau: -2 }, outcome: "Le procès traîne en longueur et finit par s'inviter dans la presse." },
          { label: "Proposer une médiation entre vous", effects: { reseau: 6, authenticite: 3 }, outcome: "Un terrain d'entente se trouve, sans casse publique." },
        ],
      },
    ],
  },
  {
    age: "26-28",
    variants: [
      {
        title: "L'album qui doit confirmer",
        text: "Après le succès, tout le monde attend le prochain album. La pression change de nature.",
        choices: [
          { label: "Prendre des risques artistiques, changer de son", effects: { creativite: 16, fanbase: -2, authenticite: 8 }, outcome: "Une partie du public ne suit pas. La critique, elle, en parle encore des années après." },
          { label: "Reproduire la formule qui a marché", effects: { fanbase: 13, image: 8, creativite: -3 }, outcome: "L'album cartonne. On commence aussi à te trouver prévisible." },
          { label: "Multiplier les featurings porteurs", effects: { reseau: 12, fanbase: 10, authenticite: -2 }, outcome: "L'album se vend bien grâce aux gros noms dessus." },
        ],
      },
      {
        title: "La panne d'inspiration",
        text: "La deadline approche. Rien ne sort, ou rien ne te convainc vraiment.",
        choices: [
          { label: "Repousser la sortie, quitte à décevoir le label", effects: { creativite: 13, reseau: -2, image: -1 }, outcome: "L'album gagne en profondeur. Le label perd patience." },
          { label: "Sortir ce que tu as, même imparfait", effects: { fanbase: -2, image: -1, reseau: 3 }, outcome: "L'album divise. Certains y trouvent un charme brut, d'autres non." },
          { label: "Travailler avec des co-auteurs pour débloquer la situation", effects: { technique: 9, creativite: 5, authenticite: -2 }, outcome: "Le résultat est solide, mais un peu moins toi." },
        ],
      },
      {
        title: "Le désaccord artistique avec le label",
        text: "Le label pousse pour une direction plus commerciale. Toi, tu vois le projet autrement.",
        choices: [
          { label: "Imposer ta vision, quitte à tendre la relation", effects: { creativite: 11, authenticite: 7, reseau: -2 }, outcome: "Le projet te ressemble pleinement. La relation avec le label, moins." },
          { label: "Faire des concessions pour préserver la relation", effects: { reseau: 8, creativite: -2 }, outcome: "Le label est rassuré. Le projet, lui, perd un peu de sa pointe." },
          { label: "Chercher un compromis créatif des deux côtés", effects: { creativite: 3, reseau: 3 }, outcome: "Ni l'un ni l'autre n'obtient tout à fait ce qu'il voulait." },
        ],
      },
      {
        title: "Le départ d'un pilier de l'équipe",
        text: "Ton producteur ou ton musicien historique annonce qu'il part vers un autre projet.",
        choices: [
          { label: "Le remplacer vite, sans casser le rythme", effects: { reseau: 5, technique: -2 }, outcome: "Le calendrier tient, mais la nouvelle formation manque encore de complicité." },
          { label: "Prendre le temps de bien reconstruire", effects: { technique: 7, fanbase: -2 }, outcome: "La suite est plus solide, au prix d'un ralentissement visible." },
          { label: "Tenter de le convaincre de rester", effects: { reseau: 8, authenticite: -1 }, outcome: "Il reste, mais la relation garde une trace de cette négociation." },
        ],
      },
      {
        title: "La vie privée exposée",
        text: "Un magazine people publie des photos et des détails sur ta vie sentimentale sans ton accord.",
        choices: [
          { label: "Répondre publiquement, reprendre le contrôle du récit", effects: { image: 6, authenticite: -2 }, outcome: "Tu reprends la main sur l'histoire, en l'exposant un peu plus encore." },
          { label: "Ignorer complètement, ne rien commenter", effects: { authenticite: 7, image: -1 }, outcome: "L'affaire s'essouffle d'elle-même, sans lui donner davantage d'écho." },
          { label: "Engager une procédure contre le magazine", effects: { image: 4, reseau: -2 }, outcome: "Le geste est remarqué, mais l'affaire s'étire dans le temps." },
        ],
      },
    ],
  },
  {
    age: "29-31",
    variants: [
      {
        title: "La tournée qui use",
        text: "Dates enchaînées, fatigue, tensions avec l'équipe. Il faut choisir un rythme.",
        choices: [
          { label: "Enchaîner sans lever le pied", effects: { fanbase: 13, technique: -2, image: -1 }, outcome: "La fanbase grandit. Le corps et le moral encaissent." },
          { label: "Lever le pied, annuler certaines dates", effects: { image: -2, technique: 7, creativite: 5 }, outcome: "Tu récupères, mais la presse parle d'un artiste 'en difficulté'." },
          { label: "Professionnaliser l'équipe autour de toi", effects: { reseau: 12, image: 8, authenticite: -2 }, outcome: "Tout tourne mieux. Ça sent aussi de plus en plus l'industrie." },
        ],
      },
      {
        title: "L'offre de télévision",
        text: "Une émission grand public te propose d'être juré ou coach régulier.",
        choices: [
          { label: "Accepter, viser une nouvelle audience", effects: { image: 16, fanbase: 6, authenticite: -3 }, outcome: "Tu deviens un visage familier, loin de la scène qui t'a fait connaître." },
          { label: "Refuser, rester focus sur la musique", effects: { authenticite: 10, creativite: 5, image: -1 }, outcome: "Le milieu salue le choix. L'exposition grand public, tu la laisses passer." },
          { label: "Négocier une apparition ponctuelle seulement", effects: { image: 8, reseau: 5 }, outcome: "Un compromis prudent, sans grand impact ni grand risque." },
        ],
      },
      {
        title: "La blessure vocale",
        text: "Une alerte médicale sur ta voix ou ton geste artistique tombe en pleine préparation d'un projet.",
        choices: [
          { label: "Repousser les soins, continuer à tout prix", effects: { fanbase: 5, technique: -3, image: -1 }, outcome: "Le public ne voit rien. Toi, tu sais ce que ça te coûte sur la durée." },
          { label: "Prendre soin de toi, quitte à annuler des dates", effects: { technique: 9, image: -1 }, outcome: "Une pause nécessaire, qui protège l'essentiel : ta voix." },
          { label: "Trouver un compromis, alléger sans t'arrêter", effects: { technique: 4, fanbase: -1 }, outcome: "Un rythme réduit, juste assez pour tenir sans tout sacrifier." },
        ],
      },
      {
        title: "La naissance d'un enfant",
        text: "Tu deviens parent. Concilier tournées, studio et vie de famille devient un vrai casse-tête.",
        choices: [
          { label: "Continuer au même rythme qu'avant", effects: { fanbase: 6, authenticite: -2 }, outcome: "La carrière ne ralentit pas. Le temps à la maison, lui, se réduit." },
          { label: "Lever le pied, prioriser la famille", effects: { authenticite: 8, fanbase: -2 }, outcome: "Le rythme de carrière ralentit, mais quelque chose d'essentiel se construit ailleurs." },
          { label: "Trouver un nouvel équilibre, plus lent mais durable", effects: { creativite: 5, technique: 4, fanbase: -1 }, outcome: "Moins de dates, mais une musique qui gagne en profondeur." },
        ],
      },
      {
        title: "Le concert historique",
        text: "On te propose de headliner une salle mythique, celle où tu rêvais de jouer un jour.",
        choices: [
          { label: "Préparer un show exceptionnel, tout donner", effects: { fanbase: 13, technique: 5, image: -1 }, outcome: "La soirée restera gravée. L'énergie investie aussi." },
          { label: "Garder un format sobre, rester toi-même", effects: { authenticite: 10, fanbase: 3 }, outcome: "Le moment est fort, sans artifice ajouté pour l'occasion." },
          { label: "Inviter d'anciens collaborateurs sur scène", effects: { reseau: 8, fanbase: 6, authenticite: -1 }, outcome: "Le concert devient un vrai moment collectif, riche en symboles." },
        ],
      },
    ],
  },
  {
    age: "32-33",
    variants: [
      {
        title: "Le scandale médiatique",
        text: "Une vieille interview, un tweet, une rumeur : l'histoire ressort au pire moment.",
        choices: [
          { label: "Assumer publiquement, sans se justifier", effects: { authenticite: 14, image: -2, fanbase: 3 }, outcome: "Le noyau dur respecte le cran. La presse continue de gratter." },
          { label: "Communication maîtrisée, excuses calculées", effects: { image: 12, authenticite: -4, reseau: 5 }, outcome: "L'affaire se tasse vite. Certains n'y croient pas une seconde." },
          { label: "Silence total, laisser passer", effects: { image: -1, authenticite: -1 }, outcome: "Le silence nourrit autant de théories qu'il en éteint." },
        ],
      },
      {
        title: "Le litige sur un sample",
        text: "Un morceau utilise un sample jamais clairé. L'ayant droit menace de porter plainte.",
        choices: [
          { label: "Négocier un accord à l'amiable, vite", effects: { reseau: -2, image: 4 }, outcome: "Ça coûte cher, mais l'affaire ne sort jamais dans la presse." },
          { label: "Aller au clash juridique, refuser de céder", effects: { authenticite: 7, image: -2, reseau: -2 }, outcome: "Le procès traîne. Une partie du public te soutient publiquement." },
          { label: "Retirer le morceau de toutes les plateformes", effects: { fanbase: -2, image: 6 }, outcome: "L'affaire s'éteint, mais un titre marquant disparaît avec elle." },
        ],
      },
      {
        title: "L'hommage inattendu",
        text: "Un artiste que tu admires depuis toujours te cite publiquement comme une influence.",
        choices: [
          { label: "Répondre publiquement, cultiver la relation", effects: { reseau: 9, image: 8 }, outcome: "Le lien se construit sous les yeux du public, avec ce que ça implique de mise en scène." },
          { label: "Rester discret, laisser l'hommage parler de lui-même", effects: { authenticite: 8, image: -1 }, outcome: "Le moment reste sobre, presque intime malgré la visibilité." },
          { label: "En profiter pour proposer une collaboration", effects: { reseau: 10, creativite: 5, authenticite: -2 }, outcome: "L'opportunité est belle. Le calcul, un peu visible aussi." },
        ],
      },
      {
        title: "La reconversion d'un rival",
        text: "Un artiste qui te faisait de l'ombre depuis des années annonce qu'il arrête la musique.",
        choices: [
          { label: "Occuper l'espace qu'il laisse vacant", effects: { fanbase: 10, image: 6 }, outcome: "Le vide se comble vite, à ton avantage." },
          { label: "Lui rendre hommage publiquement", effects: { authenticite: 7, reseau: 5 }, outcome: "Le geste est remarqué comme une marque de respect entre artistes." },
          { label: "Continuer ta route sans rien changer", effects: { authenticite: 3 }, outcome: "Sa sortie de scène ne change rien à la tienne." },
        ],
      },
      {
        title: "L'offre à l'étranger",
        text: "Un tourneur international veut t'exporter sur de nouveaux marchés, loin de ta base.",
        choices: [
          { label: "Foncer, tenter une carrière internationale", effects: { fanbase: 10, reseau: 8, authenticite: -2 }, outcome: "Ton nom voyage. Ton public historique se sent un peu délaissé." },
          { label: "Rester concentré sur ton public actuel", effects: { authenticite: 7, fanbase: -1 }, outcome: "Tu consolides ce que tu as déjà construit, sans t'éparpiller." },
          { label: "Tester une seule date à l'étranger, prudemment", effects: { reseau: 5, fanbase: 3 }, outcome: "Un premier pas mesuré, sans grand bouleversement." },
        ],
      },
    ],
  },
  {
    age: "34-36",
    variants: [
      {
        title: "La nouvelle génération",
        text: "Une vague de jeunes artistes arrive, avec des codes différents des tiens.",
        choices: [
          { label: "Collaborer avec eux, s'adapter aux codes actuels", effects: { fanbase: 10, image: 10, authenticite: -2 }, outcome: "Tu restes dans la conversation. Certains fans historiques grincent des dents." },
          { label: "Rester fidèle à ton style, sans concession", effects: { authenticite: 14, creativite: 6, fanbase: -2 }, outcome: "Tu deviens une référence assumée, quitte à perdre en visibilité immédiate." },
          { label: "Se retirer un temps de la lumière", effects: { image: -2, technique: 5, creativite: 8 }, outcome: "Le recul nourrit un prochain projet plus personnel." },
        ],
      },
      {
        title: "Monter ton propre label",
        text: "Tu as les moyens et le réseau pour lancer ta propre structure et signer de jeunes artistes.",
        choices: [
          { label: "Te lancer à fond dans le rôle de mentor", effects: { reseau: 14, image: 8, creativite: -2 }, outcome: "Tu deviens une figure respectée du milieu, moins un artiste actif." },
          { label: "Rester artiste avant tout, sans te disperser", effects: { creativite: 8, authenticite: 5, reseau: -1 }, outcome: "Tu restes concentré sur ta propre musique, sans nouvelle casquette." },
          { label: "Lancer le label mais garder un rôle discret", effects: { reseau: 8, image: 4 }, outcome: "Le projet avance doucement, sans bouleverser ta trajectoire." },
        ],
      },
      {
        title: "Le documentaire sur ta carrière",
        text: "Une plateforme veut produire un documentaire retraçant l'ensemble de ton parcours.",
        choices: [
          { label: "Ouvrir complètement les portes, tout montrer", effects: { authenticite: 12, image: 6 }, outcome: "Le portrait est sans filtre, à l'image de ce que tu as toujours défendu." },
          { label: "Garder le contrôle du montage final", effects: { image: 12, authenticite: -2 }, outcome: "L'image renvoyée est maîtrisée, un peu moins spontanée." },
          { label: "Refuser, préférer que la musique parle seule", effects: { authenticite: 7, image: -1 }, outcome: "Le mystère reste entier. L'occasion de raconter ton histoire s'efface." },
        ],
      },
      {
        title: "Le retour aux sources",
        text: "Ta ville d'origine te propose de porter un projet culturel local, loin des grandes scènes.",
        choices: [
          { label: "T'investir à fond dans le projet local", effects: { authenticite: 10, reseau: 5, fanbase: -1 }, outcome: "Le geste touche profondément ceux qui t'ont vu débuter." },
          { label: "Décliner, rester concentré sur ta carrière nationale", effects: { fanbase: 5, authenticite: -2 }, outcome: "Tu gardes le cap, en t'éloignant un peu de tes racines." },
          { label: "Trouver un format léger, entre les deux", effects: { authenticite: 5, reseau: 3 }, outcome: "Un geste symbolique, sans tout bouleverser dans ton emploi du temps." },
        ],
      },
      {
        title: "La proposition de biopic",
        text: "Un studio veut adapter ta vie au cinéma. Le scénario prend quelques libertés avec la réalité.",
        choices: [
          { label: "Accepter, superviser le scénario de près", effects: { image: 12, authenticite: 3 }, outcome: "Le film te ressemble, au prix d'un contrôle créatif partagé." },
          { label: "Accepter, laisser le studio libre", effects: { image: 14, authenticite: -2 }, outcome: "Le film cartonne. Certains détails de ta vie y sont assez réinventés." },
          { label: "Refuser, garder ton histoire pour toi", effects: { authenticite: 10, image: -1 }, outcome: "Ton parcours reste à l'abri des projecteurs hollywoodiens." },
        ],
      },
    ],
  },
  {
    age: "37+",
    variants: [
      {
        title: "La dernière ligne droite",
        text: "Le moment de penser à ce que tu laisses derrière toi.",
        choices: [
          { label: "Un dernier album, testament artistique", effects: { creativite: 16, authenticite: 10, fanbase: 3 }, outcome: "Le projet est salué comme l'aboutissement d'une trajectoire." },
          { label: "Une tournée d'adieu, pour le public", effects: { fanbase: 16, image: 12, creativite: -2 }, outcome: "Les salles sont pleines. C'était pour eux, cette dernière fois." },
          { label: "Se retirer discrètement, sans grand geste", effects: { authenticite: 8, image: -1 }, outcome: "Pas de tapage. Juste la musique qui reste." },
        ],
      },
      {
        title: "L'offre de reconversion",
        text: "Un grand label te propose un poste de direction artistique. Une autre vie possible s'ouvre.",
        choices: [
          { label: "Accepter, passer de l'autre côté du miroir", effects: { reseau: 15, image: 10, creativite: -2 }, outcome: "Tu façonnes désormais la carrière des autres, plus la tienne." },
          { label: "Refuser, continuer à créer jusqu'au bout", effects: { creativite: 13, authenticite: 8, reseau: -2 }, outcome: "Tu restes artiste, sans filet, jusqu'à la dernière note." },
          { label: "Accepter à temps partiel, garder un pied dans les deux mondes", effects: { reseau: 8, creativite: 3 }, outcome: "Un équilibre fragile, mais tenable, entre les deux vies." },
        ],
      },
      {
        title: "Le prix hommage",
        text: "Une cérémonie du secteur te propose un prix récompensant l'ensemble de ta carrière.",
        choices: [
          { label: "Accepter avec émotion, en faire un vrai moment", effects: { image: 14, fanbase: 6 }, outcome: "Le discours marque les esprits, sincère et sans retenue." },
          { label: "Accepter sobrement, sans grand discours", effects: { authenticite: 7, image: 4 }, outcome: "La reconnaissance est là, sans mise en scène excessive." },
          { label: "Décliner, refuser d'être réduit à une récompense", effects: { authenticite: 12, image: -1 }, outcome: "Le geste marque tout autant que l'aurait fait le prix lui-même." },
        ],
      },
      {
        title: "L'héritage numérique",
        text: "Une maison de disques propose de racheter les droits de tout ton catalogue, une fois pour toutes.",
        choices: [
          { label: "Vendre, sécuriser l'avenir financièrement", effects: { reseau: 8, authenticite: -2 }, outcome: "L'avenir est assuré. Ton catalogue ne t'appartient plus vraiment." },
          { label: "Refuser, garder le contrôle jusqu'au bout", effects: { authenticite: 12, reseau: -2 }, outcome: "Chaque titre reste entièrement le tien, sans compromis financier." },
          { label: "Négocier une cession partielle", effects: { reseau: 5, authenticite: -1 }, outcome: "Un compromis qui protège une partie de ton œuvre tout en sécurisant l'autre." },
        ],
      },
      {
        title: "Le dernier concert secret",
        text: "L'idée d'un ultime concert intimiste, annoncé au dernier moment, dans une petite salle, germe.",
        choices: [
          { label: "Organiser ce concert secret pour les fans historiques", effects: { authenticite: 14, fanbase: 5 }, outcome: "Un moment rare, presque confidentiel, que peu oublieront." },
          { label: "Ouvrir l'événement au plus grand nombre", effects: { fanbase: 10, authenticite: -2 }, outcome: "Le moment perd un peu de son intimité, mais touche bien plus de monde." },
          { label: "Renoncer à l'idée, préférer finir sans mise en scène", effects: { authenticite: 7 }, outcome: "Aucun dernier concert. Juste une carrière qui s'arrête, simplement." },
        ],
      },
    ],
  },
];

// Content drawn once the player goes past the last defined milestone (37+)
// and chooses to keep going instead of retiring. Age windows keep advancing
// by 3 years each cycle, variants can repeat since a career can run very long.
const LATE_CAREER_VARIANTS = [
  {
    title: "Le come-back inattendu",
    text: "Après des années plus discrètes, un titre ancien ressort au goût du jour et remet ton nom en avant.",
    choices: [
      { label: "Surfer dessus, ressortir sur scène à fond", effects: { fanbase: 8, image: 5, technique: -3 }, outcome: "Le come-back marche. Le rythme d'avant, moins évident à retrouver." },
      { label: "En profiter pour sortir un projet plus personnel", effects: { creativite: 7, authenticite: 5, fanbase: -2 }, outcome: "Peu de bruit médiatique, mais un projet qui compte vraiment pour toi." },
      { label: "Rester en retrait, laisser le moment passer", effects: { authenticite: 3, image: -3 }, outcome: "Le buzz retombe sans toi. Une occasion de plus laissée filer." },
    ],
  },
  {
    title: "La question de la santé",
    text: "Les années de scène et de studio commencent à peser physiquement.",
    choices: [
      { label: "Continuer au même rythme, quitte à forcer", effects: { fanbase: 4, technique: -6, image: -2 }, outcome: "Le public ne voit rien. Toi, tu sais ce que ça te coûte." },
      { label: "Adapter ta pratique, ralentir intelligemment", effects: { technique: 4, creativite: 3, fanbase: -2 }, outcome: "Moins de dates, mais une régularité qui tient sur la durée." },
      { label: "Prendre une vraie pause pour te soigner", effects: { image: -4, authenticite: 4 }, outcome: "Le public comprend. Certains observateurs y voient une fin annoncée." },
    ],
  },
  {
    title: "La relève te sample",
    text: "Un jeune artiste construit tout un morceau autour d'un de tes titres emblématiques.",
    choices: [
      { label: "Accepter avec enthousiasme, t'associer au projet", effects: { fanbase: 6, reseau: 5, image: 3 }, outcome: "Une nouvelle génération te redécouvre à travers lui." },
      { label: "Accepter sans t'impliquer davantage", effects: { fanbase: 3, reseau: 2 }, outcome: "Le morceau tourne bien. Ton nom circule à nouveau, discrètement." },
      { label: "Refuser, protéger ton héritage tel quel", effects: { authenticite: 5, fanbase: -3 }, outcome: "Ton catalogue reste intact. L'occasion de toucher un nouveau public s'efface." },
    ],
  },
  {
    title: "L'anniversaire de carrière",
    text: "Un magazine ou une plateforme prépare un dossier sur l'ensemble de ton parcours.",
    choices: [
      { label: "Te livrer complètement, sans filtre", effects: { authenticite: 6, image: 4 }, outcome: "Le portrait marque les esprits, dans ce qu'il a de plus honnête." },
      { label: "Garder le contrôle total de l'image renvoyée", effects: { image: 6, authenticite: -4 }, outcome: "L'image est soignée, un peu lisse aussi." },
      { label: "Décliner l'interview, laisser parler la musique", effects: { authenticite: 4, image: -3 }, outcome: "Le mystère reste entier. Certains le respectent, d'autres le regrettent." },
    ],
  },
  {
    title: "La tournée hommage collective",
    text: "Plusieurs artistes de ta génération montent une tournée commune, façon célébration collective.",
    choices: [
      { label: "Rejoindre le collectif à fond", effects: { fanbase: 6, reseau: 4, authenticite: -2 }, outcome: "L'énergie de groupe relance ta visibilité, au prix d'un peu d'individualité." },
      { label: "Participer ponctuellement, une ou deux dates", effects: { fanbase: 3, reseau: 2 }, outcome: "Une présence mesurée, qui entretient le lien sans trop t'exposer." },
      { label: "Décliner, garder ta propre tournée indépendante", effects: { authenticite: 4, fanbase: -2 }, outcome: "Tu restes maître de ta scène, loin de l'effet collectif." },
    ],
  },
  {
    title: "Le vinyle collector",
    text: "Un label spécialisé veut rééditer tout ton catalogue en vinyle, avec un packaging soigné pour les collectionneurs.",
    choices: [
      { label: "Superviser personnellement l'édition", effects: { authenticite: 5, image: 3, technique: -2 }, outcome: "Le résultat est fidèle à ce que tu voulais transmettre." },
      { label: "Laisser le label s'en charger entièrement", effects: { image: 3, authenticite: -2 }, outcome: "L'objet est beau. Il te ressemble un peu moins que prévu." },
      { label: "Refuser, laisser ton catalogue tel quel", effects: { authenticite: 3 }, outcome: "Pas de nouvel objet à collectionner, juste la musique d'origine." },
    ],
  },
  {
    title: "La rumeur de retraite",
    text: "La presse spécialisée spécule ouvertement sur une retraite prochaine, sans que tu aies rien annoncé.",
    choices: [
      { label: "Démentir fermement, annoncer de nouveaux projets", effects: { image: 5, fanbase: 3 }, outcome: "La rumeur s'éteint, remplacée par une attente autour de ce qui vient." },
      { label: "Laisser planer le doute, jouer avec le mystère", effects: { authenticite: 4, image: -2 }, outcome: "Le flou entretient une forme de fascination autour de toi." },
      { label: "Confirmer que la fin approche, assumer publiquement", effects: { authenticite: 6, fanbase: -3 }, outcome: "L'annonce change le regard porté sur chacun de tes gestes désormais." },
    ],
  },
  {
    title: "L'enseignement",
    text: "Une école de musique te propose d'animer des masterclasses régulières auprès de jeunes artistes.",
    choices: [
      { label: "Accepter à fond, devenir un vrai mentor", effects: { reseau: 6, creativite: -3, authenticite: 2 }, outcome: "Transmettre devient une part entière de ton identité d'artiste." },
      { label: "Intervenir ponctuellement, sans engagement lourd", effects: { reseau: 3, creativite: -1 }, outcome: "Quelques interventions marquantes, sans bouleverser ton emploi du temps." },
      { label: "Refuser, rester concentré sur ta propre musique", effects: { creativite: 4, reseau: -2 }, outcome: "Ton énergie reste entièrement tournée vers ta création." },
    ],
  },
  {
    title: "Le remix viral",
    text: "Un jeune producteur remixe un de tes titres historiques, qui explose soudainement sur les réseaux.",
    choices: [
      { label: "Officialiser le remix, le pousser toi-même", effects: { fanbase: 7, image: 4, authenticite: -2 }, outcome: "Le titre vit une seconde vie, portée par une toute nouvelle génération." },
      { label: "Laisser faire sans t'impliquer", effects: { fanbase: 4 }, outcome: "Le phénomène te profite, presque sans effort de ta part." },
      { label: "Demander son retrait, protéger l'œuvre originale", effects: { authenticite: 5, fanbase: -4 }, outcome: "L'œuvre reste intacte, mais l'occasion de toucher un nouveau public s'efface." },
    ],
  },
  {
    title: "Le bilan de santé",
    text: "Un contrôle médical de routine te pousse à repenser sérieusement ton rythme de vie sur scène.",
    choices: [
      { label: "Ignorer les recommandations, continuer comme avant", effects: { fanbase: 3, technique: -5 }, outcome: "Rien ne change en apparence. Le corps, lui, encaisse en silence." },
      { label: "Suivre les conseils à la lettre, ralentir", effects: { technique: 5, fanbase: -3 }, outcome: "Le rythme baisse, mais la longévité s'en trouve renforcée." },
      { label: "Adapter juste ce qu'il faut", effects: { technique: 2, fanbase: -1 }, outcome: "Un ajustement mesuré, sans renoncer à grand-chose." },
    ],
  },
];

function getAgeLabel(index) {
  if (index < SEASON_SLOTS.length) return SEASON_SLOTS[index].age;
  const extraCycles = index - SEASON_SLOTS.length + 1;
  const start = 37 + extraCycles * 3;
  return `${start}-${start + 2}`;
}

function getSeasonVariant(index) {
  if (index < SEASON_SLOTS.length) return pickVariant(index);
  return LATE_CAREER_VARIANTS[Math.floor(Math.random() * LATE_CAREER_VARIANTS.length)];
}

// Every season played past the last defined milestone (37+) reshapes the artist rather than
// just wearing them down: technique, fanbase and image erode with time, while creativite and
// authenticite grow — the "wise elder" effect. Since stats are clamped at 100, this growth
// runs out of room once you're already near the top there, while the losses keep going —
// that's what makes waiting too long a real risk instead of a free bonus.
function lateCareerWear(index) {
  if (index < SEASON_SLOTS.length) return null;
  const cycle = index - SEASON_SLOTS.length + 1; // 1, 2, 3...
  return {
    technique: -Math.min(2 + cycle * 2, 20),
    fanbase: -Math.min(1 + cycle, 14),
    image: -Math.min(cycle, 10),
    // Créativité/Authenticité grow for the first few extra seasons (the "wise elder" effect),
    // then the trend reverses — past that point, more seasons genuinely cost you on every axis.
    // This means grinding seasons forever no longer guarantees a decent Note.
    creativite: cycle <= 6 ? Math.min(1 + Math.floor(cycle / 2), 4) : -(cycle - 6),
    authenticite: cycle <= 7 ? Math.min(2 + Math.floor(cycle / 2), 5) : -(cycle - 7),
  };
}

// Les Diapason — a recurring awards ceremony, every 4 seasons. Reaching the threshold only
// gives a 50% chance of nomination; winning is a separate weighted roll (better Note = better odds, not guaranteed).
const AWARDS_NAME = "Les Diapason";
const AWARDS_FREQUENCY = 4;
const AWARDS_NOMINATION_THRESHOLD = 65;
const AWARDS_NOMINATION_CHANCE = 0.5;

function maybeApplyAwards(statsInput, seasonIndex) {
  if ((seasonIndex + 1) % AWARDS_FREQUENCY !== 0) {
    return { statsOut: statsInput, awardsResult: null };
  }
  const note = computeLegendNote(statsInput);
  if (note < AWARDS_NOMINATION_THRESHOLD || Math.random() >= AWARDS_NOMINATION_CHANCE) {
    return { statsOut: statsInput, awardsResult: { nominated: false } };
  }
  const winChance = Math.min(0.1, Math.max(0.015, (note - 55) / 300));
  const won = Math.random() < winChance;
  const bonus = won ? 20 : 5;
  const statsOut = { ...statsInput };
  const awardsDeltas = {};
  STATS_META.forEach((s) => {
    const before = statsOut[s.key];
    statsOut[s.key] = clamp(statsOut[s.key] + bonus);
    awardsDeltas[s.key] = statsOut[s.key] - before;
  });
  return { statsOut, awardsResult: { nominated: true, won, deltas: awardsDeltas } };
}

// Every season, a chance to land a hit — scales with Technique (100 Technique = 30% chance).
// A hit is, above all, a song that reaches people: it boosts Fanbase.
const HIT_CHANCE_AT_MAX_TECHNIQUE = 0.3;
const HIT_BONUS = 15;

function maybeScoreHit(statsInput) {
  const chance = (statsInput.technique / 100) * HIT_CHANCE_AT_MAX_TECHNIQUE;
  if (Math.random() >= chance) {
    return { statsOut: statsInput, hitResult: null };
  }
  const statsOut = { ...statsInput };
  const deltas = {};
  ["reseau", "fanbase", "image"].forEach((key) => {
    const before = statsOut[key];
    statsOut[key] = clamp(statsOut[key] + HIT_BONUS);
    deltas[key] = statsOut[key] - before;
  });
  return { statsOut, hitResult: { deltas } };
}

// A rare, once-per-career opportunity that can only strike before 35. ~2% chance per season,
// so most careers never see it. When it does happen, it's a real double-edged choice, not a
// free bonus — going all-in trades some Technique for a much bigger spike elsewhere.
const FATE_EVENT_MAX_INDEX = 7; // seasons 0-7 = 16-17 through 32-33 (fully before 35)
const FATE_EVENT_CHANCE = 0.04;
const FATE_EVENTS = [
  {
    title: "Le featuring de rêve",
    text: "Une star mondiale que tu écoutais en boucle ado t'envoie un message ce soir : elle veut un feat avec toi, maintenant, en studio, sans contrat ni préparation.",
    options: [
      {
        label: "Foncer en studio cette nuit même",
        risky: true,
        successChance: 0.55,
        successEffects: { fanbase: 19, creativite: 15, authenticite: 10, technique: -4 },
        successOutcome: "Le morceau sort brut, habité — et il cartonne bien au-delà de ce que tu espérais.",
        failEffects: { fanbase: -3, technique: -8, image: -5 },
        failOutcome: "Le morceau sort clairement pas fini. La star ne rappelle plus.",
      },
      {
        label: "Demander un délai pour bien préparer ton couplet",
        risky: false,
        effects: { fanbase: 7, creativite: 5, authenticite: 4 },
        outcome: "Le morceau est plus propre, l'opportunité un peu refroidie.",
      },
    ],
  },
  {
    title: "Le buzz incontrôlable",
    text: "Un extrait de toi, filmé par hasard, explose sur les réseaux cette nuit. Le monde entier regarde, là, maintenant.",
    options: [
      {
        label: "Sortir un titre surprise avant l'aube, pendant que ça chauffe",
        risky: true,
        successChance: 0.55,
        successEffects: { fanbase: 19, image: 13, creativite: 10 },
        successOutcome: "Timing parfait — le titre explose encore plus fort que l'extrait qui l'a précédé.",
        failEffects: { fanbase: -4, image: -6, authenticite: -3 },
        failOutcome: "Le titre sort trop vite, mal maîtrisé, et déçoit ceux qui avaient adoré l'extrait.",
      },
      {
        label: "Laisser infuser sans rien précipiter",
        risky: false,
        effects: { fanbase: 7, image: 5 },
        outcome: "Tu perds l'effet de surprise, mais tu gardes la maîtrise.",
      },
    ],
  },
  {
    title: "La scène de la dernière chance",
    text: "Le tête d'affiche d'un énorme festival tombe malade deux heures avant son passage. Les organisateurs t'appellent, toi, pour le remplacer ce soir.",
    options: [
      {
        label: "Monter sur scène sans filet",
        risky: true,
        successChance: 0.55,
        successEffects: { fanbase: 20, authenticite: 13, image: 8 },
        successOutcome: "Le public découvre un artiste habité — la légende commence là, sur cette scène.",
        failEffects: { image: -10, technique: -6, fanbase: -2 },
        failOutcome: "Le trac te trahit, la prestation est chaotique, des vidéos gênantes circulent déjà.",
      },
      {
        label: "Décliner, tu n'es pas prêt pour ça",
        risky: false,
        effects: { authenticite: 5, image: 3 },
        outcome: "Tu restes dans ta zone. L'occasion ne se représentera peut-être jamais.",
      },
    ],
  },
  {
    title: "Le mentor légendaire",
    text: "Un producteur qui a façonné des légendes te repère par hasard dans une soirée et te propose de tout lâcher pour venir en studio avec lui, cette nuit, sans contrat, juste sur confiance.",
    options: [
      {
        label: "Le suivre les yeux fermés",
        risky: true,
        successChance: 0.55,
        successEffects: { technique: 15, creativite: 15, authenticite: 8 },
        successOutcome: "L'expérience transforme durablement ta musique — tu ne feras plus jamais de la même façon.",
        failEffects: { technique: -8, authenticite: -4 },
        failOutcome: "Il te pousse dans une direction qui ne te correspond pas. Tu chantes faux, hors de ta zone.",
      },
      {
        label: "Demander un vrai rendez-vous, encadré",
        risky: false,
        effects: { reseau: 8, technique: 4 },
        outcome: "Plus prudent — mais tu risques de le voir filer vers un autre artiste.",
      },
    ],
  },
];

const RANDOM_EVENTS = [
  { text: "Un titre que tu avais oublié devient viral sur les réseaux, des années après sa sortie.", effects: { fanbase: 6, image: 3 } },
  { text: "Une maison de disques concurrente tente de te débaucher en coulisses.", effects: { reseau: 5 } },
  { text: "Un journaliste écrit une critique élogieuse de ton dernier projet.", effects: { image: 4, creativite: 2 } },
  { text: "Une rumeur de brouille avec ton équipe technique circule.", effects: { image: -4, reseau: -3 } },
  { text: "Un producteur reconnu te propose une session studio surprise.", effects: { technique: 5, reseau: 4 } },
  { text: "Un extrait non terminé fuite en ligne avant sa sortie officielle.", effects: { image: -3, fanbase: 3 } },
  { text: "Tu es invité à un festival plus gros que ce que tu avais jamais fait.", effects: { fanbase: 7, reseau: 3 } },
  { text: "Une polémique éclate autour d'un de tes textes, jugé trop clivant.", effects: { authenticite: 4, image: -5 } },
  { text: "Un ancien mentor te félicite publiquement sur ton évolution.", effects: { authenticite: 3, image: 3 } },
  { text: "Une plateforme de streaming te met en avant sur sa playlist phare.", effects: { fanbase: 8 } },
];

function computeLegendNote(stats) {
  const raw =
    stats.creativite * 0.3 +
    stats.authenticite * 0.3 +
    stats.fanbase * 0.2 +
    stats.image * 0.1 +
    stats.technique * 0.1;
  return clamp(raw);
}

const GENRE_TITLES = {
  rap: [
    { min: 90, title: "Légende du rap game" },
    { min: 75, title: "Figure majeure du rap français" },
    { min: 60, title: "Rappeur respecté du milieu" },
    { min: 45, title: "Carrière honnête, sans plus" },
    { min: 30, title: "Un nom parmi tant d'autres" },
    { min: 0, title: "Oublié du rap game" },
  ],
  variete: [
    { min: 90, title: "Icône de la chanson française" },
    { min: 75, title: "Grand nom de la variété" },
    { min: 60, title: "Chanteur populaire, tête d'affiche" },
    { min: 45, title: "Carrière honnête, sans plus" },
    { min: 30, title: "Voix de complément de programmation" },
    { min: 0, title: "Chanteur qui n'a jamais percé" },
  ],
  electro: [
    { min: 90, title: "Légende des dancefloors" },
    { min: 75, title: "DJ culte, tête d'affiche des festivals" },
    { min: 60, title: "DJ respecté du circuit" },
    { min: 45, title: "Carrière honnête, sans plus" },
    { min: 30, title: "DJ de seconde partie de soirée" },
    { min: 0, title: "Playlist SoundCloud à douze écoutes" },
  ],
  rock: [
    { min: 90, title: "Légende du rock" },
    { min: 75, title: "Pilier historique de la scène rock" },
    { min: 60, title: "Groupe culte, fidèle à ses fans" },
    { min: 45, title: "Carrière honnête, sans plus" },
    { min: 30, title: "Groupe de salles de bar" },
    { min: 0, title: "Groupe séparé sans un seul album" },
  ],
};

function legendTitle(note, genreId) {
  const bands = GENRE_TITLES[genreId] || GENRE_TITLES.variete;
  return bands.find((b) => note >= b.min).title;
}

// Badges — evaluated at the end of a career from final stats + choice history.
// Persisted across playthroughs via a real database (see src/lib/storage.js) so the collection builds up over time.
const BADGES = [
  {
    id: "virtuose",
    name: "Virtuose",
    desc: "Technique à 90 ou plus en fin de carrière.",
    check: (ctx) => ctx.stats.technique >= 90,
  },
  {
    id: "createur",
    name: "Esprit créatif",
    desc: "Créativité à 90 ou plus en fin de carrière.",
    check: (ctx) => ctx.stats.creativite >= 90,
  },
  {
    id: "authentique",
    name: "100% authentique",
    desc: "Authenticité à 90 ou plus en fin de carrière.",
    check: (ctx) => ctx.stats.authenticite >= 90,
  },
  {
    id: "star",
    name: "Star populaire",
    desc: "Fanbase à 90 ou plus en fin de carrière.",
    check: (ctx) => ctx.stats.fanbase >= 90,
  },
  {
    id: "icone",
    name: "Icône médiatique",
    desc: "Image à 90 ou plus en fin de carrière.",
    check: (ctx) => ctx.stats.image >= 90,
  },
  {
    id: "connecte",
    name: "Carnet d'adresses",
    desc: "Réseau à 90 ou plus en fin de carrière.",
    check: (ctx) => ctx.stats.reseau >= 90,
  },
  {
    id: "legende",
    name: "Légende du genre",
    desc: "Note de légende de 90 ou plus.",
    check: (ctx) => ctx.legendNote >= 90,
  },
  {
    id: "equilibre",
    name: "Carrière équilibrée",
    desc: "Toutes les stats à 55 ou plus en fin de carrière.",
    check: (ctx) => Object.values(ctx.stats).every((v) => v >= 55),
  },
  {
    id: "chaotique",
    name: "Carrière chaotique",
    desc: "Un écart d'au moins 70 points entre ta meilleure et ta pire stat.",
    check: (ctx) => {
      const vals = Object.values(ctx.stats);
      return Math.max(...vals) - Math.min(...vals) >= 70;
    },
  },
  {
    id: "oublie",
    name: "Oublié du game",
    desc: "Terminer une carrière avec une note de légende sous 20.",
    check: (ctx) => ctx.legendNote < 20,
  },
  {
    id: "sans_compromis",
    name: "Sans compromis",
    desc: "N'avoir jamais signé avec un label ou un manager.",
    check: (ctx) => !ctx.history.some((h) => h.choiceLabel.startsWith("Signer")),
  },
  {
    id: "bagarreur",
    name: "Tête brûlée",
    desc: "Avoir répondu frontalement à un clash.",
    check: (ctx) => ctx.history.some((h) => h.choiceLabel.includes("Répondre frontalement")),
  },
  {
    id: "les_4_genres",
    name: "Multi-instrumentiste",
    desc: "Avoir terminé au moins une carrière dans chacun des 4 genres.",
    check: (ctx) => ctx.genresPlayed && ctx.genresPlayed.length >= 4,
  },
  {
    id: "coup_du_destin",
    name: "Le coup du destin",
    desc: "Avoir vécu l'opportunité rare qui n'arrive qu'une fois dans une carrière.",
    check: (ctx) => ctx.fateEventUsed,
  },
  {
    id: "diapason_win",
    name: "Récompensé aux Diapason",
    desc: "Avoir remporté la cérémonie des Diapason au moins une fois.",
    check: (ctx) => ctx.history.some((h) => h.awardsWon),
  },
  {
    id: "hitmaker",
    name: "Hitmaker",
    desc: "Avoir placé au moins 3 hits au cours d'une même carrière.",
    check: (ctx) => ctx.history.filter((h) => h.hit).length >= 3,
  },
  {
    id: "depart_eclair",
    name: "Départ éclair",
    desc: "Prendre sa retraite après 2 saisons ou moins.",
    check: (ctx) => ctx.history.length <= 2,
  },
  {
    id: "marathon",
    name: "Marathonien",
    desc: "Jouer 15 saisons ou plus avant de t'arrêter.",
    check: (ctx) => ctx.history.length >= 15,
  },
  {
    id: "novice_legende",
    name: "L'autodidacte qui a tout appris",
    desc: "Terminer une carrière en Autodidacte avec une Note de 75 ou plus.",
    check: (ctx) => ctx.backgroundId === "novice" && ctx.legendNote >= 75,
  },
  {
    id: "famille_legende",
    name: "Plus qu'un nom de famille",
    desc: "Terminer une carrière issue d'une Famille de musiciens avec une Note de 75 ou plus.",
    check: (ctx) => ctx.backgroundId === "famille" && ctx.legendNote >= 75,
  },
  {
    id: "rue_legende",
    name: "De la rue au sommet",
    desc: "Terminer une carrière Autoproduit / rue avec une Note de 75 ou plus.",
    check: (ctx) => ctx.backgroundId === "rue" && ctx.legendNote >= 75,
  },
  {
    id: "conservatoire_legende",
    name: "La rigueur récompensée",
    desc: "Terminer une carrière Conservatoire avec une Note de 75 ou plus.",
    check: (ctx) => ctx.backgroundId === "conservatoire" && ctx.legendNote >= 75,
  },
  {
    id: "diplomate",
    name: "Diplomate",
    desc: "Avoir désamorcé un clash en coulisses plutôt que d'y répondre publiquement.",
    check: (ctx) => ctx.history.some((h) => h.choiceLabel.includes("Désamorcer en coulisses")),
  },
  {
    id: "come_back",
    name: "Come-back réussi",
    desc: "Avoir surfé à fond sur un retour inattendu en fin de carrière.",
    check: (ctx) => ctx.history.some((h) => h.choiceLabel.includes("Surfer dessus")),
  },
  {
    id: "heritage_partage",
    name: "Héritage transmis",
    desc: "Avoir accepté avec enthousiasme qu'un jeune artiste te sample.",
    check: (ctx) => ctx.history.some((h) => h.choiceLabel.includes("Accepter avec enthousiasme")),
  },
  {
    id: "reconversion",
    name: "Reconversion réussie",
    desc: "Avoir accepté un poste de direction artistique en toute fin de carrière.",
    check: (ctx) => ctx.history.some((h) => h.choiceLabel.includes("passer de l'autre côté du miroir")),
  },
  {
    id: "streak_7",
    name: "Semaine parfaite",
    desc: "Réussir le défi du jour 7 jours d'affilée.",
    check: (ctx) => ctx.dailyStreak >= 7,
  },
  {
    id: "streak_30",
    name: "Mois de légende",
    desc: "Réussir le défi du jour 30 jours d'affilée.",
    check: (ctx) => ctx.dailyStreak >= 30,
  },
  {
    id: "legendaire_debloque",
    name: "Défi légendaire",
    desc: "Atteindre une Note de 95 ou plus.",
    check: (ctx) => ctx.legendaryDone,
  },
  {
    id: "perfection",
    name: "Perfection",
    desc: "Toutes les stats à 100 en fin de carrière.",
    check: (ctx) => Object.values(ctx.stats).every((v) => v >= 100),
  },
  {
    id: "elite",
    name: "Élite",
    desc: "Toutes les stats à 80 ou plus en fin de carrière.",
    check: (ctx) => Object.values(ctx.stats).every((v) => v >= 80),
  },
  {
    id: "roi_rap",
    name: "Roi du Rap",
    desc: "Terminer une carrière en Rap avec une Note de 85 ou plus.",
    check: (ctx) => ctx.genreId === "rap" && ctx.legendNote >= 85,
  },
  {
    id: "icone_pop",
    name: "Icône Pop",
    desc: "Terminer une carrière en Variété / Pop avec une Note de 85 ou plus.",
    check: (ctx) => ctx.genreId === "variete" && ctx.legendNote >= 85,
  },
  {
    id: "prodige_electro",
    name: "Prodige Électro",
    desc: "Terminer une carrière en Électro avec une Note de 85 ou plus.",
    check: (ctx) => ctx.genreId === "electro" && ctx.legendNote >= 85,
  },
  {
    id: "legende_rock",
    name: "Légende Rock",
    desc: "Terminer une carrière en Rock avec une Note de 85 ou plus.",
    check: (ctx) => ctx.genreId === "rock" && ctx.legendNote >= 85,
  },
  {
    id: "discret_mais_solide",
    name: "Discret mais solide",
    desc: "Terminer une carrière de 10 saisons ou plus sans jamais placer de hit.",
    check: (ctx) => ctx.history.length >= 10 && ctx.history.every((h) => !h.hit),
  },
  {
    id: "double_diapason",
    name: "Doublé aux Diapason",
    desc: "Remporter la cérémonie des Diapason au moins deux fois dans la même carrière.",
    check: (ctx) => ctx.history.filter((h) => h.awardsWon).length >= 2,
  },
  {
    id: "etoile_filante",
    name: "Étoile filante",
    desc: "Prendre sa retraite après une seule saison avec une Note de 50 ou plus.",
    check: (ctx) => ctx.history.length === 1 && ctx.legendNote >= 50,
  },
];

// ---------- CHALLENGES ----------
// Daily/weekly challenges are picked deterministically from the current date, so every
// player sees the same one without needing a server. Each is checkable from a single
// finished career, same shape as badges.

const DAILY_CHALLENGES = [
  { desc: "Termine une carrière avec une Note de 50 ou plus.", check: (ctx) => ctx.legendNote >= 50 },
  { desc: "Termine une carrière en Rap avec une Note de 60 ou plus.", check: (ctx) => ctx.genreId === "rap" && ctx.legendNote >= 60 },
  { desc: "Termine une carrière avec Authenticité à 70 ou plus.", check: (ctx) => ctx.stats.authenticite >= 70 },
  { desc: "Termine une carrière avec Créativité à 70 ou plus.", check: (ctx) => ctx.stats.creativite >= 70 },
  { desc: "Termine une carrière sans jamais signer avec un label ou un manager.", check: (ctx) => !ctx.history.some((h) => h.choiceLabel.startsWith("Signer")) },
  { desc: "Termine une carrière en 5 saisons ou moins.", check: (ctx) => ctx.history.length <= 5 },
  { desc: "Termine une carrière avec Fanbase à 70 ou plus.", check: (ctx) => ctx.stats.fanbase >= 70 },
  { desc: "Termine une carrière avec Technique à 70 ou plus.", check: (ctx) => ctx.stats.technique >= 70 },
  { desc: "Termine une carrière en Électro avec une Note de 55 ou plus.", check: (ctx) => ctx.genreId === "electro" && ctx.legendNote >= 55 },
  { desc: "Termine une carrière en Variété avec une Note de 55 ou plus.", check: (ctx) => ctx.genreId === "variete" && ctx.legendNote >= 55 },
  { desc: "Termine une carrière en Rock avec une Note de 55 ou plus.", check: (ctx) => ctx.genreId === "rock" && ctx.legendNote >= 55 },
  { desc: "Termine une carrière en Autodidacte avec une Note de 55 ou plus.", check: (ctx) => ctx.backgroundId === "novice" && ctx.legendNote >= 55 },
  { desc: "Termine une carrière en Famille de musiciens avec une Note de 55 ou plus.", check: (ctx) => ctx.backgroundId === "famille" && ctx.legendNote >= 55 },
  { desc: "Termine une carrière Autoproduit / rue avec une Note de 55 ou plus.", check: (ctx) => ctx.backgroundId === "rue" && ctx.legendNote >= 55 },
  { desc: "Termine une carrière Conservatoire avec une Note de 55 ou plus.", check: (ctx) => ctx.backgroundId === "conservatoire" && ctx.legendNote >= 55 },
];

const WEEKLY_CHALLENGES = [
  { desc: "Termine une carrière avec une Note de 80 ou plus.", check: (ctx) => ctx.legendNote >= 80 },
  { desc: "Termine une carrière sans jamais signer avec un label ou un manager.", check: (ctx) => !ctx.history.some((h) => h.choiceLabel.startsWith("Signer")) },
  { desc: "Termine une carrière avec toutes les stats à 55 ou plus.", check: (ctx) => Object.values(ctx.stats).every((v) => v >= 55) },
  { desc: "Termine une carrière de 15 saisons ou plus.", check: (ctx) => ctx.history.length >= 15 },
  { desc: "Termine une carrière en 2 saisons ou moins.", check: (ctx) => ctx.history.length <= 2 },
  { desc: "Termine une carrière avec Authenticité et Créativité toutes deux à 80 ou plus.", check: (ctx) => ctx.stats.authenticite >= 80 && ctx.stats.creativite >= 80 },
  { desc: "Termine une carrière avec un écart d'au moins 80 points entre ta meilleure et ta pire stat.", check: (ctx) => { const v = Object.values(ctx.stats); return Math.max(...v) - Math.min(...v) >= 80; } },
  { desc: "Termine une carrière en ayant désamorcé un clash en coulisses.", check: (ctx) => ctx.history.some((h) => h.choiceLabel.includes("Désamorcer en coulisses")) },
];

const LEGENDARY_CHALLENGE = { desc: "Atteins une Note de 95 ou plus.", check: (ctx) => ctx.legendNote >= 95 };

function dayOfYear(d) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d - start) / 86400000);
}

function isoWeekNumber(d) {
  return Math.ceil(dayOfYear(d) / 7);
}

function dateKey(d) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function weekKey(d) {
  return `${d.getFullYear()}-W${isoWeekNumber(d)}`;
}

function getTodayChallenge() {
  const now = new Date();
  return DAILY_CHALLENGES[dayOfYear(now) % DAILY_CHALLENGES.length];
}

function getWeekChallenge() {
  const now = new Date();
  return WEEKLY_CHALLENGES[isoWeekNumber(now) % WEEKLY_CHALLENGES.length];
}

// ---------- UI ----------

function StatBar({ label, value, color, desc }) {
  const [showInfo, setShowInfo] = useState(false);
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, fontWeight: 600, color: "#4A4368", marginBottom: 3, fontFamily: "'Inter', sans-serif" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {label}
          <button
            onClick={() => setShowInfo((v) => !v)}
            aria-label={`Qu'est-ce que ${label} ?`}
            style={{
              width: 15,
              height: 15,
              borderRadius: "50%",
              border: "1px solid #B9AFD4",
              background: "transparent",
              color: "#6B6285",
              fontSize: 9,
              lineHeight: 1,
              cursor: "pointer",
              padding: 0,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "inherit",
            }}
          >
            i
          </button>
        </span>
        <span>{value}</span>
      </div>
      <div style={{ height: 6, background: "#EDE7F5", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${value}%`, background: color, transition: "width 0.5s ease" }} />
      </div>
      {showInfo && (
        <div style={{ fontSize: 11.5, color: "#6B6285", marginTop: 5, lineHeight: 1.4, fontFamily: "'Inter', sans-serif" }}>
          {desc}
        </div>
      )}
    </div>
  );
}

function NoteSparkline({ points, fillWidth }) {
  if (!points || points.length < 2) return null;
  const w = 400;
  const h = 56;
  const pad = 4;
  const max = 100;
  // Fixed scale: the line grows left-to-right as seasons pass, instead of stretching
  // to fill the whole width from the very first point. A typical full playthrough is
  // ~20 points; beyond that, the scale grows with it so nothing gets compressed.
  // fillWidth=true (used for the end-of-career full summary) always spans the full box.
  const MIN_SPAN = 20;
  const denominator = fillWidth ? points.length - 1 : Math.max(points.length - 1, MIN_SPAN - 1);
  const stepX = (w - pad * 2) / denominator;
  const coords = points.map((v, i) => {
    const x = pad + i * stepX;
    const y = pad + (1 - v / max) * (h - pad * 2);
    return [x, y];
  });
  const linePath = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1][0].toFixed(1)},${h - pad} L${coords[0][0].toFixed(1)},${h - pad} Z`;
  const last = coords[coords.length - 1];
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E8A33D" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E8A33D" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#sparkFill)" />
      <path d={linePath} fill="none" stroke="#E8A33D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle
        cx={last[0]}
        cy={last[1]}
        r="4"
        fill="#E8A33D"
        style={{ transition: "cx 0.5s ease, cy 0.5s ease" }}
      />
      <circle cx={last[0]} cy={last[1]} r="7" fill="none" stroke="#E8A33D" strokeWidth="1.5" opacity="0.5">
        <animate attributeName="r" values="4;10;4" dur="1.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.6;0;0.6" dur="1.6s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

function computeStartingStats(bg, gn) {
  const base = { ...bg.base };
  Object.entries(gn.mod).forEach(([k, v]) => {
    base[k] = clamp(base[k] + v);
  });
  return base;
}

function NoteRing({ value, size = 148 }) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - value / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2DBEF" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#E8A33D"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
      <text
        x="50%"
        y="49%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="'Fraunces', serif"
        fontWeight="700"
        fontSize="40"
        fill="#241C40"
      >
        {value}
      </text>
      <text
        x="50%"
        y="68%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="'Space Mono', monospace"
        fontSize="10"
        letterSpacing="2"
        fill="#6B6285"
      >
        NOTE
      </text>
    </svg>
  );
}

function pickVariant(index) {
  const slot = SEASON_SLOTS[index];
  return slot.variants[Math.floor(Math.random() * slot.variants.length)];
}

function DeltaRow({ deltas }) {
  const entries = Object.entries(deltas || {}).filter(([, v]) => v !== 0);
  if (entries.length === 0) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {entries.map(([key, v]) => {
        const meta = STATS_META.find((s) => s.key === key);
        const positive = v > 0;
        return (
          <span
            key={key}
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 11.5,
              fontWeight: 700,
              padding: "3px 8px",
              borderRadius: 6,
              background: positive ? "rgba(122,158,126,0.15)" : "rgba(196,87,75,0.15)",
              color: positive ? "#4F8F54" : "#C25548",
            }}
          >
            {meta.label} {positive ? "+" : ""}
            {v}
          </span>
        );
      })}
    </div>
  );
}

function StatsPanel({ stats }) {
  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #EDE7F5", borderRadius: 10, padding: 16, marginTop: 12 }}>
      {STATS_META.map((s) => (
        <StatBar key={s.key} label={s.label} value={stats[s.key]} color={s.color} desc={s.desc} />
      ))}
    </div>
  );
}

const sectionTitleStyle = {
  fontFamily: "'Space Mono', monospace",
  fontSize: 11,
  letterSpacing: 2,
  color: "#57507A",
  textTransform: "uppercase",
  marginBottom: 10,
};

const dividerStyle = {
  height: 1,
  background: "#EDE7F5",
  margin: "4px 0 24px",
};

function StepTitle({ number, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: "50%",
          background: "#E8A33D",
          color: "#1A1024",
          fontSize: 11,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Space Mono', monospace",
          flexShrink: 0,
        }}
      >
        {number}
      </div>
      <h2 style={{ ...sectionTitleStyle, marginBottom: 0 }}>{label}</h2>
    </div>
  );
}

const pressCardStyle = {
  background: "linear-gradient(180deg, #FFFFFF, #FBF7EE)",
  border: "1px solid #D8CFEA",
  borderRadius: 14,
  padding: "20px 18px",
  marginBottom: 16,
  boxShadow: "inset 0 1px 0 rgba(35,25,60,0.05)",
};

function cardButtonStyle(active) {
  return {
    textAlign: "left",
    padding: "13px 16px",
    borderRadius: 12,
    border: active ? "1px solid #E8A33D" : "1px solid #E2DBEF",
    borderLeft: active ? "3px solid #E8A33D" : "3px solid #E2DBEF",
    background: active ? "linear-gradient(180deg, rgba(232,163,61,0.10), rgba(232,163,61,0.03))" : "#FFFFFF",
    color: "#241C40",
    cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: active ? "0 4px 14px rgba(232,163,61,0.08)" : "none",
    width: "100%",
  };
}

function ChallengeResultRow({ label, passed, desc, extra }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        background: passed ? "linear-gradient(180deg, rgba(232,163,61,0.10), rgba(232,163,61,0.02))" : "#FFFFFF",
        border: passed ? "1px solid #E8A33D" : "1px solid #E2DBEF",
        borderRadius: 12,
        padding: "10px 14px",
      }}
    >
      <div style={{ fontSize: 16, lineHeight: 1.3 }}>{passed ? "✓" : "—"}</div>
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: "#241C40" }}>
          {label} {passed && <span style={{ color: "#B8791F" }}>· réussi</span>}
        </div>
        <div style={{ fontSize: 11.5, color: "#6B6285", marginTop: 2, lineHeight: 1.4 }}>{desc}</div>
        {extra && <div style={{ fontSize: 11.5, color: "#B8791F", marginTop: 3 }}>{extra}</div>}
      </div>
    </div>
  );
}

function TrophiesView({ unlockedBadgeIds, badgesLoaded }) {
  return (
    <div>
      <h2 style={{ ...sectionTitleStyle, textAlign: "center" }}>
        Trophées {badgesLoaded && `(${unlockedBadgeIds.length}/${BADGES.length})`}
      </h2>
      <p style={{ color: "#6B6285", fontSize: 12.5, textAlign: "center", marginBottom: 18, lineHeight: 1.5 }}>
        Ta collection, cumulée au fil de toutes tes carrières.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {BADGES.map((b) => {
          const unlocked = unlockedBadgeIds.includes(b.id);
          return (
            <div
              key={b.id}
              style={{
                border: "1px solid #E2DBEF",
                background: unlocked ? "linear-gradient(180deg, rgba(232,163,61,0.08), rgba(232,163,61,0.02))" : "#F1EBDD",
                borderRadius: 12,
                padding: 12,
                opacity: unlocked ? 1 : 0.55,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    border: `1.5px solid ${unlocked ? "#E8A33D" : "#B9AFD4"}`,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    flexShrink: 0,
                  }}
                >
                  {unlocked ? "★" : "?"}
                </span>
                <span style={{ fontSize: 12.5, fontWeight: 700, fontFamily: "'Fraunces', serif" }}>{b.name}</span>
              </div>
              <div style={{ fontSize: 11, color: "#6B6285", lineHeight: 1.4 }}>{b.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChallengesView({ dailyStreak, lastWeeklyKey, legendaryDone }) {
  const today = new Date();
  const daily = getTodayChallenge();
  const weekly = getWeekChallenge();
  const weeklyDoneThisWeek = lastWeeklyKey === weekKey(today);

  return (
    <div>
      <h2 style={{ ...sectionTitleStyle, textAlign: "center" }}>Tes défis</h2>
      {dailyStreak > 0 && (
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 700, color: "#B8791F" }}>
            🔥 {dailyStreak}
          </div>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#6B6285", letterSpacing: 1.5, textTransform: "uppercase" }}>
            jour{dailyStreak > 1 ? "s" : ""} d'affilée
          </div>
        </div>
      )}

      <div style={{ display: "grid", gap: 12 }}>
        <div style={pressCardStyle}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#B8791F", letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>
            Défi du jour
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.5, color: "#241C40" }}>{daily.desc}</div>
          <div style={{ fontSize: 11, color: "#6B6285", marginTop: 8 }}>Termine une carrière aujourd'hui pour le valider.</div>
        </div>

        <div style={pressCardStyle}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#7C5FC4", letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>
            Défi de la semaine {weeklyDoneThisWeek && "· réussi"}
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.5, color: "#241C40" }}>{weekly.desc}</div>
        </div>

        <div style={{ ...pressCardStyle, opacity: legendaryDone ? 1 : 0.85 }}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#6B6285", letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>
            Défi légendaire {legendaryDone && <span style={{ color: "#B8791F" }}>· débloqué</span>}
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.5, color: "#241C40" }}>{LEGENDARY_CHALLENGE.desc}</div>
        </div>
      </div>
    </div>
  );
}

function LeaderboardView() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const listResult = await storage.list("score:", true);
        const keys = listResult && listResult.keys ? listResult.keys : [];
        const results = await Promise.all(
          keys.map(async (k) => {
            try {
              const r = await storage.get(k, true);
              return r ? JSON.parse(r.value) : null;
            } catch (e) {
              return null;
            }
          })
        );
        const sorted = results.filter(Boolean).sort((a, b) => b.note - a.note).slice(0, 20);
        if (!cancelled) setEntries(sorted);
      } catch (e) {
        if (!cancelled) setError(true);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <h2 style={{ ...sectionTitleStyle, textAlign: "center" }}>Classement mondial</h2>
      <p style={{ color: "#6B6285", fontSize: 12.5, textAlign: "center", marginBottom: 18, lineHeight: 1.5 }}>
        Les meilleures Notes publiées par tous les joueurs de Trajectory.
      </p>
      {loading && <div style={{ textAlign: "center", color: "#6B6285", fontSize: 13 }}>Chargement du classement...</div>}
      {!loading && error && (
        <div style={{ textAlign: "center", color: "#C25548", fontSize: 13 }}>
          Impossible de charger le classement pour le moment.
        </div>
      )}
      {!loading && !error && entries.length === 0 && (
        <div style={{ textAlign: "center", color: "#6B6285", fontSize: 13 }}>
          Personne n'a encore publié de Note. Termine une carrière pour être le premier.
        </div>
      )}
      {!loading && entries.length > 0 && (
        <div style={{ display: "grid", gap: 8 }}>
          {entries.map((e, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                background: i < 3 ? "linear-gradient(180deg, rgba(232,163,61,0.10), rgba(232,163,61,0.02))" : "#FFFFFF",
                border: i < 3 ? "1px solid #E8A33D" : "1px solid #E2DBEF",
                borderRadius: 12,
                padding: "10px 14px",
              }}
            >
              <div
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 15,
                  fontWeight: 700,
                  color: i < 3 ? "#B8791F" : "#6B6285",
                  width: 22,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "#241C40", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {e.name}
                </div>
                <div style={{ fontSize: 11, color: "#6B6285" }}>
                  {e.title} · {e.genre}
                </div>
              </div>
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 700, color: "#241C40" }}>
                {e.note}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function navTabStyle(active, disabled) {
  return {
    padding: "9px 4px",
    borderRadius: 9,
    border: "none",
    background: active ? "linear-gradient(180deg, #F0B454, #DB8F2C)" : "transparent",
    color: disabled ? "#C9C0DE" : active ? "#1A1024" : "#57507A",
    fontWeight: 700,
    fontSize: 11.5,
    fontFamily: "inherit",
    cursor: disabled ? "default" : "pointer",
  };
}

const secondaryButtonStyle = {
  width: "100%",
  padding: "13px 16px",
  borderRadius: 12,
  border: "1px solid #D8CFEA",
  background: "transparent",
  color: "#57507A",
  fontWeight: 600,
  fontSize: 13,
  letterSpacing: 0.3,
  cursor: "pointer",
  fontFamily: "inherit",
};

function primaryButtonStyle(disabled) {
  return {
    width: "100%",
    padding: "15px 16px",
    borderRadius: 12,
    border: "none",
    background: disabled ? "#D8CFEA" : "linear-gradient(180deg, #F0B454, #DB8F2C)",
    color: disabled ? "#8B81AC" : "#1A1024",
    fontWeight: 700,
    fontSize: 14,
    letterSpacing: 0.2,
    cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: "inherit",
    boxShadow: disabled ? "none" : "0 6px 18px rgba(232,163,61,0.22)",
  };
}
export default function App() {
  const [activeTab, setActiveTab] = useState("play"); // play | leaderboard
  const [stage, setStage] = useState("intro");
  const [backgroundId, setBackgroundId] = useState(null);
  const [artistGender, setArtistGender] = useState("m");
  const [artistName, setArtistName] = useState(() => randomArtistName("m"));
  const [genreId, setGenreId] = useState(null);
  const [stats, setStats] = useState(null);
  const [seasonIndex, setSeasonIndex] = useState(0);
  const [seasonEvent, setSeasonEvent] = useState(null);
  const [history, setHistory] = useState([]);
  const [phase, setPhase] = useState("choice"); // choice | recap
  const [lastOutcome, setLastOutcome] = useState(null);
  const [usedEvents, setUsedEvents] = useState([]);
  const [unlockedBadgeIds, setUnlockedBadgeIds] = useState([]);
  const [genresPlayed, setGenresPlayed] = useState([]);
  const [newlyUnlocked, setNewlyUnlocked] = useState([]);
  const [confirmingRetire, setConfirmingRetire] = useState(false);
  const [fateEventUsed, setFateEventUsed] = useState(false);
  const [pendingSeasonState, setPendingSeasonState] = useState(null);
  const [activeFateEvent, setActiveFateEvent] = useState(null);
  const [badgesLoaded, setBadgesLoaded] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [scoreSubmitted, setScoreSubmitted] = useState(false);
  const [submittingScore, setSubmittingScore] = useState(false);
  const shareCanvasRef = useRef(null);
  const [shareCardReady, setShareCardReady] = useState(false);
  const [dailyStreak, setDailyStreak] = useState(0);
  const [lastDailyDate, setLastDailyDate] = useState(null);
  const [lastWeeklyKey, setLastWeeklyKey] = useState(null);
  const [legendaryDone, setLegendaryDone] = useState(false);
  const [challengeResult, setChallengeResult] = useState(null); // shown after a run completes

  useEffect(() => {
    async function loadProgress() {
      try {
        const badgesResult = await storage.get("unlocked-badges", false);
        if (badgesResult) setUnlockedBadgeIds(JSON.parse(badgesResult.value));
      } catch (e) {
        // no badges saved yet
      }
      try {
        const genresResult = await storage.get("genres-played", false);
        if (genresResult) setGenresPlayed(JSON.parse(genresResult.value));
      } catch (e) {
        // no genres saved yet
      }
      try {
        const nameResult = await storage.get("player-name", false);
        if (nameResult) setPlayerName(nameResult.value);
      } catch (e) {
        // no saved pseudo yet
      }
      try {
        const streakResult = await storage.get("daily-streak", false);
        if (streakResult) {
          const parsed = JSON.parse(streakResult.value);
          setDailyStreak(parsed.streak || 0);
          setLastDailyDate(parsed.lastDate || null);
        }
      } catch (e) {
        // no streak saved yet
      }
      try {
        const weeklyResult = await storage.get("weekly-progress", false);
        if (weeklyResult) setLastWeeklyKey(JSON.parse(weeklyResult.value).lastWeekKey || null);
      } catch (e) {
        // no weekly progress saved yet
      }
      try {
        const legendaryResult = await storage.get("legendary-done", false);
        if (legendaryResult) setLegendaryDone(legendaryResult.value === "true");
      } catch (e) {
        // legendary challenge not done yet
      }
      setBadgesLoaded(true);
    }
    loadProgress();
  }, []);

  const background = BACKGROUNDS.find((b) => b.id === backgroundId);
  const genre = GENRES.find((g) => g.id === genreId);

  function pickGender(g) {
    setArtistGender(g);
    setArtistName(randomArtistName(g));
  }

  function rerollName() {
    setArtistName(randomArtistName(artistGender));
  }

  function startCareer() {
    if (!background || !genre) return;
    setStats(computeStartingStats(background, genre));
    setStage("playing");
    setSeasonIndex(0);
    setSeasonEvent(getSeasonVariant(0));
    setHistory([]);
    setFateEventUsed(false);
    setActiveFateEvent(null);
    setPendingSeasonState(null);
  }

  function pickChoice(choice) {
    const before = { ...stats };
    let newStats = { ...stats };
    const choiceDeltas = {};
    Object.entries(choice.effects).forEach(([k, v]) => {
      newStats[k] = clamp(newStats[k] + v);
      choiceDeltas[k] = newStats[k] - before[k];
    });

    let eventText = null;
    const eventDeltas = {};
    if (Math.random() < 0.25) {
      const available = RANDOM_EVENTS.map((_, i) => i).filter((i) => !usedEvents.includes(i));
      if (available.length > 0) {
        const idx = available[Math.floor(Math.random() * available.length)];
        const ev = RANDOM_EVENTS[idx];
        Object.entries(ev.effects).forEach(([k, v]) => {
          const beforeEv = newStats[k];
          newStats[k] = clamp(newStats[k] + v);
          eventDeltas[k] = newStats[k] - beforeEv;
        });
        eventText = ev.text;
        setUsedEvents((prev) => [...prev, idx]);
      }
    }

    const canTriggerFate = !fateEventUsed && seasonIndex <= FATE_EVENT_MAX_INDEX;
    if (canTriggerFate && Math.random() < FATE_EVENT_CHANCE) {
      setFateEventUsed(true);
      setActiveFateEvent(FATE_EVENTS[Math.floor(Math.random() * FATE_EVENTS.length)]);
      setPendingSeasonState({
        newStats,
        choiceLabel: choice.label,
        outcome: choice.outcome,
        choiceDeltas,
        eventText,
        eventDeltas,
      });
      setPhase("fate");
      return;
    }

    const wear = lateCareerWear(seasonIndex);
    const wearDeltas = {};
    if (wear) {
      Object.entries(wear).forEach(([k, v]) => {
        const beforeWear = newStats[k];
        newStats[k] = clamp(newStats[k] + v);
        wearDeltas[k] = newStats[k] - beforeWear;
      });
    }

    const { statsOut, awardsResult } = maybeApplyAwards(newStats, seasonIndex);
    newStats = statsOut;

    const { statsOut: statsAfterHit, hitResult } = maybeScoreHit(newStats);
    newStats = statsAfterHit;

    setStats(newStats);
    setLastOutcome({
      choiceLabel: choice.label,
      outcome: choice.outcome,
      event: eventText,
      choiceDeltas,
      eventDeltas,
      wearDeltas,
      awardsResult,
      hitResult,
    });
    setHistory((prev) => [
      ...prev,
      {
        age: getAgeLabel(seasonIndex),
        title: seasonEvent.title,
        choiceLabel: choice.label,
        outcome: choice.outcome,
        event: eventText,
        statsSnapshot: newStats,
        awardsWon: awardsResult?.won || false,
        hit: !!hitResult,
      },
    ]);
    setPhase("recap");
  }

  function pickFateOption(option) {
    const { newStats: baseStats, choiceLabel, outcome, choiceDeltas, eventText, eventDeltas } = pendingSeasonState;

    let resolvedEffects;
    let resolvedOutcome;
    let won = null;
    if (option.risky) {
      won = Math.random() < option.successChance;
      resolvedEffects = won ? option.successEffects : option.failEffects;
      resolvedOutcome = won ? option.successOutcome : option.failOutcome;
    } else {
      resolvedEffects = option.effects;
      resolvedOutcome = option.outcome;
    }

    let finalStats = { ...baseStats };
    const fateDeltas = {};
    Object.entries(resolvedEffects).forEach(([k, v]) => {
      const before = finalStats[k];
      finalStats[k] = clamp(finalStats[k] + v);
      fateDeltas[k] = finalStats[k] - before;
    });

    const { statsOut, awardsResult } = maybeApplyAwards(finalStats, seasonIndex);
    finalStats = statsOut;

    const { statsOut: statsAfterHit, hitResult } = maybeScoreHit(finalStats);
    finalStats = statsAfterHit;

    setStats(finalStats);
    setLastOutcome({
      choiceLabel,
      outcome,
      event: eventText,
      choiceDeltas,
      eventDeltas,
      fateOutcome: resolvedOutcome,
      fateWon: won,
      fateDeltas,
      awardsResult,
      hitResult,
    });
    setHistory((prev) => [
      ...prev,
      {
        age: getAgeLabel(seasonIndex),
        title: seasonEvent.title,
        choiceLabel,
        outcome,
        event: eventText,
        statsSnapshot: finalStats,
        awardsWon: awardsResult?.won || false,
        hit: !!hitResult,
      },
    ]);
    setPendingSeasonState(null);
    setActiveFateEvent(null);
    setPhase("recap");
  }

  function nextSeason() {
    const nextIndex = seasonIndex + 1;
    if (nextIndex > MAX_SEASON_INDEX) {
      finishCareer();
      return;
    }
    setSeasonIndex(nextIndex);
    setSeasonEvent(getSeasonVariant(nextIndex));
    setPhase("choice");
    setLastOutcome(null);
    setConfirmingRetire(false);
  }

  async function finishCareer() {
    const finalGenresPlayed = genresPlayed.includes(genreId) ? genresPlayed : [...genresPlayed, genreId];
    const note = computeLegendNote(stats);
    const baseCtx = { stats, legendNote: note, history, genreId, backgroundId, genresPlayed: finalGenresPlayed, fateEventUsed };

    // Reconcile the streak first: if the last success wasn't today or yesterday, it's broken.
    const today = new Date();
    const todayKey = dateKey(today);
    const yesterdayKey = dateKey(new Date(today.getTime() - 86400000));
    const thisWeekKey = weekKey(today);

    let streakBefore = dailyStreak;
    if (lastDailyDate && lastDailyDate !== todayKey && lastDailyDate !== yesterdayKey) {
      streakBefore = 0;
    }

    const dailyChallenge = getTodayChallenge();
    const weeklyChallenge = getWeekChallenge();
    const dailyPassed = dailyChallenge.check(baseCtx);
    const weeklyPassed = weeklyChallenge.check(baseCtx);
    const legendaryPassedNow = LEGENDARY_CHALLENGE.check(baseCtx);

    let newDailyStreak = streakBefore;
    let newLastDailyDate = lastDailyDate;
    if (dailyPassed && lastDailyDate !== todayKey) {
      newDailyStreak = lastDailyDate === yesterdayKey ? streakBefore + 1 : 1;
      newLastDailyDate = todayKey;
    }

    const newLastWeeklyKey = weeklyPassed ? thisWeekKey : lastWeeklyKey;
    const newLegendaryDone = legendaryDone || legendaryPassedNow;

    const ctx = { ...baseCtx, dailyStreak: newDailyStreak, legendaryDone: newLegendaryDone };

    const earnedThisRun = BADGES.filter((b) => b.check(ctx)).map((b) => b.id);
    const merged = Array.from(new Set([...unlockedBadgeIds, ...earnedThisRun]));
    const justUnlocked = earnedThisRun.filter((id) => !unlockedBadgeIds.includes(id));

    setGenresPlayed(finalGenresPlayed);
    setUnlockedBadgeIds(merged);
    setNewlyUnlocked(justUnlocked);
    setDailyStreak(newDailyStreak);
    setLastDailyDate(newLastDailyDate);
    setLastWeeklyKey(newLastWeeklyKey);
    setLegendaryDone(newLegendaryDone);
    setChallengeResult({
      dailyPassed,
      dailyDesc: dailyChallenge.desc,
      weeklyPassed,
      weeklyDesc: weeklyChallenge.desc,
      legendaryPassedNow,
      streak: newDailyStreak,
    });

    try {
      await storage.set("unlocked-badges", JSON.stringify(merged), false);
      await storage.set("genres-played", JSON.stringify(finalGenresPlayed), false);
      await storage.set("daily-streak", JSON.stringify({ streak: newDailyStreak, lastDate: newLastDailyDate }), false);
      await storage.set("weekly-progress", JSON.stringify({ lastWeekKey: newLastWeeklyKey }), false);
      if (newLegendaryDone) await storage.set("legendary-done", "true", false);
    } catch (e) {
      // storage failed, results still shown for this session
    }

    setStage("end");
    setScoreSubmitted(false);
  }

  async function renderShareCard() {
    const canvas = shareCanvasRef.current;
    if (!canvas || !stats) return;
    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    try {
      await Promise.all([
        document.fonts.load('700 90px Fraunces'),
        document.fonts.load('600 30px "Space Mono"'),
        document.fonts.load('500 30px Inter'),
      ]);
    } catch (e) {
      // fonts may not be ready; canvas will fall back to system fonts
    }

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#FBF7ED");
    grad.addColorStop(1, "#F3ECDC");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const glow1 = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 700);
    glow1.addColorStop(0, "rgba(232,163,61,0.16)");
    glow1.addColorStop(1, "rgba(232,163,61,0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(W, H, 0, W, H, 800);
    glow2.addColorStop(0, "rgba(155,126,222,0.14)");
    glow2.addColorStop(1, "rgba(155,126,222,0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";

    // Logo mark
    ctx.save();
    ctx.translate(W / 2, 150);
    ctx.strokeStyle = "#D8CFEA";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 70, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#E8A33D";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-58, 46);
    ctx.lineTo(-22, 10);
    ctx.lineTo(6, 32);
    ctx.lineTo(64, -34);
    ctx.stroke();
    ctx.fillStyle = "#E8A33D";
    ctx.beginPath();
    ctx.arc(64, -34, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Eyebrow (genre)
    ctx.fillStyle = "#B8791F";
    ctx.font = '700 28px "Space Mono", monospace';
    ctx.fillText((genre?.name || "MUSIC").toUpperCase(), W / 2, 282);

    // Wordmark
    ctx.fillStyle = "#241C40";
    ctx.font = "600 76px Fraunces, Georgia, serif";
    ctx.fillText("Trajectory", W / 2, 380);

    // Divider
    ctx.strokeStyle = "#E8A33D";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 60, 415);
    ctx.lineTo(W / 2 + 60, 415);
    ctx.stroke();

    // Artist name
    ctx.fillStyle = "#241C40";
    ctx.font = "700 88px Fraunces, Georgia, serif";
    ctx.fillText(artistName || "Artiste", W / 2, 555);

    // Subtitle
    ctx.fillStyle = "#6B6285";
    ctx.font = "500 34px Inter, sans-serif";
    ctx.fillText(`${background?.name || ""} · ${genre?.name || ""}`, W / 2, 610);

    // Note ring
    const cx = W / 2;
    const cy = 930;
    const r = 230;
    const lw = 32;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#E2DBEF";
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#E8A33D";
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (legendNote / 100) * Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#241C40";
    ctx.font = "700 190px Fraunces, Georgia, serif";
    ctx.fillText(String(legendNote), cx, cy + 58);

    ctx.fillStyle = "#8B81AC";
    ctx.font = '700 26px "Space Mono", monospace';
    ctx.fillText("NOTE", cx, cy + 112);

    // Legend title
    ctx.fillStyle = "#241C40";
    ctx.font = "700 52px Fraunces, Georgia, serif";
    wrapCanvasText(ctx, title || "", cx, 1290, 900, 62);

    // Stats grid (2 columns x 3 rows)
    if (stats) {
      const colW = 410;
      const colGap = 40;
      const gridLeft = cx - colW - colGap / 2;
      const gridRight = cx + colGap / 2;
      const rowH = 108;
      const gridTop = 1440;
      STATS_META.forEach((s, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x0 = col === 0 ? gridLeft : gridRight;
        const y0 = gridTop + row * rowH;
        const value = stats[s.key];

        ctx.textAlign = "left";
        ctx.fillStyle = "#6B6285";
        ctx.font = "700 26px Inter, sans-serif";
        ctx.fillText(s.label.toUpperCase(), x0, y0);

        ctx.textAlign = "right";
        ctx.fillStyle = "#241C40";
        ctx.font = "700 30px Fraunces, Georgia, serif";
        ctx.fillText(String(value), x0 + colW, y0);

        drawRoundRect(ctx, x0, y0 + 14, colW, 14, 7);
        ctx.fillStyle = "#E2DBEF";
        ctx.fill();
        drawRoundRect(ctx, x0, y0 + 14, colW * (value / 100), 14, 7);
        ctx.fillStyle = s.color;
        ctx.fill();
      });
      ctx.textAlign = "center";
    }

    // Footer tagline
    ctx.fillStyle = "#6B6285";
    ctx.font = "500 30px Inter, sans-serif";
    ctx.fillText("Fais ta propre carrière sur Trajectory", cx, H - 90);

    setShareCardReady(true);
  }

  function downloadShareCard() {
    const canvas = shareCanvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeName = (artistName || "artiste").replace(/\s+/g, "-").toLowerCase();
      a.download = `trajectory-${safeName}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, "image/png");
  }

  async function submitScore() {
    const name = (playerName || "Anonyme").trim().slice(0, 20) || "Anonyme";
    const key = `score:${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const payload = {
      name,
      note: legendNote,
      title,
      genre: genre?.name || "",
      background: background?.name || "",
      ts: Date.now(),
    };
    setSubmittingScore(true);
    try {
      await storage.set(key, JSON.stringify(payload), true);
      await storage.set("player-name", name, false);
      setScoreSubmitted(true);
    } catch (e) {
      // submission failed silently — the player can retry
    }
    setSubmittingScore(false);
  }

  const legendNote = useMemo(() => (stats ? computeLegendNote(stats) : 0), [stats]);
  const title = legendTitle(legendNote, genreId);

  useEffect(() => {
    if (stage === "end") {
      setShareCardReady(false);
      renderShareCard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  const bestMoment = useMemo(() => {
    if (history.length === 0) return null;
    return history.reduce((best, h) => {
      const gain = Object.values(h.statsSnapshot).reduce((a, b) => a + b, 0);
      const bestGain = Object.values(best.statsSnapshot).reduce((a, b) => a + b, 0);
      return gain > bestGain ? h : best;
    }, history[0]);
  }, [history]);

  const noteSeries = useMemo(() => {
    if (!stats) return [];
    const start = background && genre ? computeLegendNote(computeStartingStats(background, genre)) : null;
    const series = history.map((h) => computeLegendNote(h.statsSnapshot));
    return start !== null ? [clamp(start), ...series] : series;
  }, [history, stats, background, genre]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(ellipse 900px 500px at 50% -10%, rgba(232,163,61,0.10) 0%, transparent 60%), radial-gradient(ellipse 700px 600px at 100% 100%, rgba(155,126,222,0.08) 0%, transparent 50%), linear-gradient(180deg, #FBF7ED 0%, #F3ECDC 100%)",
        color: "#241C40",
        fontFamily: "'Inter', sans-serif",
        padding: "28px 16px 40px",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;0,9..144,700;0,9..144,900;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; }
        button { transition: opacity 0.15s ease, transform 0.1s ease; }
        button:active { transform: scale(0.98); }
      `}</style>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="22.5" stroke="#D8CFEA" strokeWidth="1" />
            <circle cx="24" cy="24" r="15" stroke="#D8CFEA" strokeWidth="1" />
            <path
              d="M8 32 L18 24 L26 29 L40 12"
              stroke="#E8A33D"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <circle cx="40" cy="12" r="2.75" fill="#E8A33D" />
          </svg>
        </div>
        <div
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 10.5,
            letterSpacing: 4,
            color: "#B8791F",
            textTransform: "uppercase",
            marginBottom: 4,
            textAlign: "center",
          }}
        >
          Music
        </div>
        <h1
          style={{
            fontFamily: "'Fraunces', Georgia, serif",
            fontOpticalSizing: "auto",
            fontSize: 38,
            fontWeight: 600,
            textAlign: "center",
            margin: "0 0 12px",
            letterSpacing: -0.8,
            color: "#241C40",
          }}
        >
          Trajectory
        </h1>
        <div
          style={{
            width: 40,
            height: 2,
            background: "linear-gradient(90deg, transparent, #E8A33D, transparent)",
            margin: "0 auto 20px",
          }}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr 1fr",
            gap: 6,
            background: "#F1EBDD",
            border: "1px solid #E2DBEF",
            borderRadius: 12,
            padding: 4,
            marginBottom: 26,
          }}
        >
          <button
            onClick={() => setActiveTab("play")}
            style={navTabStyle(activeTab === "play")}
          >
            Jouer
          </button>
          <button
            onClick={() => setActiveTab("leaderboard")}
            style={navTabStyle(activeTab === "leaderboard")}
          >
            Classement
          </button>
          <button
            onClick={() => setActiveTab("challenges")}
            style={navTabStyle(activeTab === "challenges")}
          >
            Défis
          </button>
          <button
            onClick={() => setActiveTab("trophies")}
            style={navTabStyle(activeTab === "trophies")}
          >
            Trophées
          </button>
        </div>

        {activeTab === "leaderboard" && <LeaderboardView />}
        {activeTab === "challenges" && (
          <ChallengesView dailyStreak={dailyStreak} lastWeeklyKey={lastWeeklyKey} legendaryDone={legendaryDone} />
        )}
        {activeTab === "trophies" && (
          <TrophiesView unlockedBadgeIds={unlockedBadgeIds} badgesLoaded={badgesLoaded} />
        )}

        {activeTab === "play" && (
          <>
        {stage === "intro" && (
          <div>
            <p style={{ color: "#4A4368", fontSize: 15, lineHeight: 1.7, marginBottom: 28, textAlign: "center" }}>
              Incarne un artiste, de tes 16 ans jusqu'à la légende — ou l'oubli. Chaque choix compte, jusqu'au bout.
            </p>
            <div style={{ display: "grid", gap: 12, marginBottom: 32 }}>
              {[
                { icon: "🎭", text: "Crée ton artiste : origine, genre musical, nom" },
                { icon: "🎲", text: "Traverse des saisons pleines de choix qui changent tout — contrats, clashs, scandales, coups de chance" },
                { icon: "🏆", text: "Débloque des trophées, relève des défis, grimpe au classement mondial" },
              ].map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                    background: "#FFFFFF",
                    border: "1px solid #E2DBEF",
                    borderRadius: 12,
                    padding: "14px 16px",
                  }}
                >
                  <div style={{ fontSize: 20 }}>{item.icon}</div>
                  <div style={{ fontSize: 13.5, color: "#4A4368", lineHeight: 1.5, paddingTop: 2 }}>{item.text}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setStage("creation")} style={primaryButtonStyle(false)}>
              Commencer
            </button>
          </div>
        )}

        {stage === "creation" && (
          <div>
            <p style={{ color: "#4A4368", fontSize: 14, lineHeight: 1.6, marginBottom: 10, textAlign: "center" }}>
              Une carrière musicale entière, des premiers sons à la légende (ou pas).
              Tes choix de départ sont définitifs — assume-les jusqu'au bout.
            </p>
            {badgesLoaded && unlockedBadgeIds.length > 0 && (
              <p style={{ color: "#6B6285", fontSize: 12, textAlign: "center", marginBottom: 24, fontFamily: "'Space Mono', monospace" }}>
                🏆 {unlockedBadgeIds.length}/{BADGES.length} trophées débloqués
              </p>
            )}
            {(!badgesLoaded || unlockedBadgeIds.length === 0) && <div style={{ marginBottom: 24 }} />}

            <StepTitle number={1} label="Ton nom d'artiste" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
              <button onClick={() => pickGender("m")} style={cardButtonStyle(artistGender === "m")}>
                <div style={{ fontWeight: 700, fontSize: 14, textAlign: "center" }}>Masculin</div>
              </button>
              <button onClick={() => pickGender("f")} style={cardButtonStyle(artistGender === "f")}>
                <div style={{ fontWeight: 700, fontSize: 14, textAlign: "center" }}>Féminin</div>
              </button>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 28,
              }}
            >
              <input
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder="Nom d'artiste"
                maxLength={24}
                style={{
                  flex: 1,
                  padding: "13px 16px",
                  borderRadius: 12,
                  border: "1px solid #E2DBEF",
                  background: "#FFFFFF",
                  color: "#241C40",
                  fontFamily: "'Fraunces', serif",
                  fontSize: 18,
                  fontWeight: 700,
                }}
              />
              <button
                onClick={rerollName}
                title="Suggérer un nom au hasard"
                style={{ ...secondaryButtonStyle, width: "auto", padding: "13px 14px" }}
              >
                🎲
              </button>
            </div>

            <div style={dividerStyle} />

            <StepTitle number={2} label="D'où viens-tu ?" />
            <div style={{ display: "grid", gap: 10, marginBottom: 28 }}>
              {BACKGROUNDS.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setBackgroundId(b.id)}
                  style={cardButtonStyle(backgroundId === b.id)}
                >
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>{b.name}</div>
                  <div style={{ fontSize: 12.5, color: "#57507A" }}>{b.tagline}</div>
                </button>
              ))}
            </div>

            <div style={dividerStyle} />

            <StepTitle number={3} label="Ton genre musical" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 28 }}>
              {GENRES.map((g) => (
                <button key={g.id} onClick={() => setGenreId(g.id)} style={cardButtonStyle(genreId === g.id)}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{g.name}</div>
                </button>
              ))}
            </div>

            <button
              disabled={!backgroundId || !genreId || !artistName.trim()}
              onClick={startCareer}
              style={primaryButtonStyle(!backgroundId || !genreId || !artistName.trim())}
            >
              Commencer la carrière
            </button>
          </div>
        )}

        {stage === "playing" && stats && seasonEvent && (
          <div>
            <div
              style={{
                background: "#FFFFFF",
                border: "1px solid #E2DBEF",
                borderRadius: 16,
                padding: "16px 18px 10px",
                marginBottom: 22,
                boxShadow: "inset 0 1px 0 rgba(35,25,60,0.05)",
              }}
            >
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: 13, color: "#6B6285", marginBottom: 8 }}>{artistName}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: noteSeries.length >= 2 ? 6 : 0 }}>
                <div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#6B6285", letterSpacing: 1.5, textTransform: "uppercase" }}>
                    Saison {seasonIndex + 1}
                  </div>
                  <div style={{ fontFamily: "'Fraunces', serif", fontSize: 15, color: "#4A4368", marginTop: 1 }}>
                    {getAgeLabel(seasonIndex)} ans
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#6B6285", letterSpacing: 1.5, textTransform: "uppercase" }}>
                    Note
                  </div>
                  <div style={{ fontFamily: "'Fraunces', serif", fontSize: 26, fontWeight: 700, color: "#B8791F", lineHeight: 1.1 }}>
                    {legendNote}
                  </div>
                </div>
              </div>
              {noteSeries.length >= 2 && <NoteSparkline points={noteSeries} />}
            </div>

            {phase === "choice" && (
              <div>
                {seasonIndex >= SEASON_SLOTS.length && (
                  <div
                    style={{
                      fontSize: 12,
                      color: "#C25548",
                      background: "rgba(196,87,75,0.1)",
                      border: "1px solid rgba(196,87,75,0.3)",
                      borderRadius: 8,
                      padding: "8px 12px",
                      marginBottom: 14,
                      lineHeight: 1.4,
                    }}
                  >
                    ⏳ Chaque saison en plus forge ta réputation d'artiste accompli (Créativité, Authenticité), mais use ton corps et ta place dans le métier (Technique, Fanbase, Image). Passé un moment, ce gain compte moins — à toi de sentir le bon moment pour t'arrêter.
                  </div>
                )}
                <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, marginBottom: 8 }}>
                  {seasonEvent.title}
                </h2>
                <p style={{ color: "#4A4368", fontSize: 14.5, lineHeight: 1.6, marginBottom: 20 }}>
                  {seasonEvent.text}
                </p>
                <div style={{ display: "grid", gap: 10, marginBottom: 24 }}>
                  {seasonEvent.choices.map((c, i) => (
                    <button key={i} onClick={() => pickChoice(c)} style={cardButtonStyle(false)}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{c.label}</div>
                    </button>
                  ))}
                </div>
                <StatsPanel stats={stats} />
              </div>
            )}

            {phase === "fate" && activeFateEvent && (
              <div>
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 10.5,
                    color: "#B8791F",
                    letterSpacing: 2.5,
                    textTransform: "uppercase",
                    textAlign: "center",
                    marginBottom: 10,
                  }}
                >
                  ✦ Opportunité rare ✦
                </div>
                <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 24, marginBottom: 8, textAlign: "center" }}>
                  {activeFateEvent.title}
                </h2>
                <p style={{ color: "#4A4368", fontSize: 14.5, lineHeight: 1.6, marginBottom: 22, textAlign: "center" }}>
                  {activeFateEvent.text}
                </p>
                <div style={{ display: "grid", gap: 10 }}>
                  {activeFateEvent.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => pickFateOption(opt)}
                      style={{
                        ...cardButtonStyle(false),
                        border: "1px solid #E8A33D",
                        background: "linear-gradient(180deg, rgba(232,163,61,0.10), rgba(232,163,61,0.02))",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{opt.label}</div>
                      {opt.risky && (
                        <div style={{ fontSize: 11, color: "#B8791F", marginTop: 4 }}>
                          ⚡ Risqué — {Math.round(opt.successChance * 100)}% de réussite, sinon un vrai revers
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {phase === "recap" && lastOutcome && (
              <div>
                <div style={pressCardStyle}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#B8791F", letterSpacing: 2, marginBottom: 8 }}>
                    SAISON {seasonIndex + 1} — {getAgeLabel(seasonIndex)} ANS
                  </div>
                  <div style={{ fontFamily: "'Fraunces', serif", fontSize: 18, marginBottom: 10, lineHeight: 1.3 }}>
                    « {lastOutcome.outcome} »
                  </div>
                  <div style={{ fontSize: 12.5, color: "#57507A", marginBottom: 10 }}>
                    Choix : {lastOutcome.choiceLabel}
                  </div>
                  <DeltaRow deltas={lastOutcome.choiceDeltas} />
                  {lastOutcome.event && (
                    <div style={{ borderTop: "1px solid #D8CFEA", paddingTop: 10, marginTop: 10 }}>
                      <div style={{ fontSize: 12.5, color: "#7C5FC4", marginBottom: 8 }}>✦ {lastOutcome.event}</div>
                      <DeltaRow deltas={lastOutcome.eventDeltas} />
                    </div>
                  )}
                  {lastOutcome.wearDeltas && Object.values(lastOutcome.wearDeltas).some((v) => v !== 0) && (
                    <div style={{ borderTop: "1px solid #D8CFEA", paddingTop: 10, marginTop: 10 }}>
                      <div style={{ fontSize: 12.5, color: "#C25548", marginBottom: 8 }}>⏳ L'usure du temps</div>
                      <DeltaRow deltas={lastOutcome.wearDeltas} />
                    </div>
                  )}
                  {lastOutcome.fateOutcome && (
                    <div style={{ borderTop: "1px solid #E8A33D", paddingTop: 10, marginTop: 10 }}>
                      <div style={{ fontSize: 12.5, color: "#B8791F", marginBottom: 6, fontWeight: 700 }}>
                        ✦ Le coup du destin
                        {lastOutcome.fateWon === true && <span style={{ color: "#4F8F54" }}> · réussi</span>}
                        {lastOutcome.fateWon === false && <span style={{ color: "#C25548" }}> · raté</span>}
                      </div>
                      <div style={{ fontSize: 12.5, color: "#4A4368", marginBottom: 8, lineHeight: 1.4 }}>{lastOutcome.fateOutcome}</div>
                      <DeltaRow deltas={lastOutcome.fateDeltas} />
                    </div>
                  )}
                  {lastOutcome.awardsResult && lastOutcome.awardsResult.nominated && (
                    <div style={{ borderTop: "1px solid #E8A33D", paddingTop: 10, marginTop: 10 }}>
                      <div style={{ fontSize: 12.5, color: "#B8791F", marginBottom: 6, fontWeight: 700 }}>
                        🏆 {AWARDS_NAME}
                        {lastOutcome.awardsResult.won ? (
                          <span style={{ color: "#4F8F54" }}> · Nommé, remporté</span>
                        ) : (
                          <span style={{ color: "#C25548" }}> · Nommé, pas remporté</span>
                        )}
                      </div>
                      <div style={{ fontSize: 12.5, color: "#4A4368", marginBottom: 8, lineHeight: 1.4 }}>
                        {lastOutcome.awardsResult.won
                          ? "Ta carrière est officiellement reconnue par la profession — un vrai tournant."
                          : "Nommé, c'est déjà une reconnaissance en soi, même sans repartir avec le prix."}
                      </div>
                      <DeltaRow deltas={lastOutcome.awardsResult.deltas} />
                    </div>
                  )}
                  {lastOutcome.awardsResult && lastOutcome.awardsResult.nominated === false && (
                    <div style={{ borderTop: "1px solid #E2DBEF", paddingTop: 10, marginTop: 10 }}>
                      <div style={{ fontSize: 12, color: "#6B6285", fontStyle: "italic" }}>
                        La cérémonie des {AWARDS_NAME} a eu lieu cette saison — pas encore assez reconnu pour y être invité.
                      </div>
                    </div>
                  )}
                  {lastOutcome.hitResult && (
                    <div style={{ borderTop: "1px solid #E8A33D", paddingTop: 10, marginTop: 10 }}>
                      <div style={{ fontSize: 12.5, color: "#7C5FC4", marginBottom: 6, fontWeight: 700 }}>
                        🎵 Un hit !
                      </div>
                      <div style={{ fontSize: 12.5, color: "#4A4368", marginBottom: 8, lineHeight: 1.4 }}>
                        Un de tes titres cette saison touche bien plus de monde que prévu.
                      </div>
                      <DeltaRow deltas={lastOutcome.hitResult.deltas} />
                    </div>
                  )}
                </div>
                <button onClick={nextSeason} style={primaryButtonStyle(false)}>
                  Saison suivante
                </button>

                {!confirmingRetire ? (
                  <button
                    onClick={() => setConfirmingRetire(true)}
                    style={{ ...secondaryButtonStyle, marginTop: 10 }}
                  >
                    Prendre sa retraite maintenant
                  </button>
                ) : (
                  <div
                    style={{
                      marginTop: 10,
                      border: "1.5px solid #C25548",
                      background: "rgba(196,87,75,0.08)",
                      borderRadius: 10,
                      padding: 14,
                    }}
                  >
                    <div style={{ fontSize: 13, color: "#241C40", marginBottom: 12, lineHeight: 1.5 }}>
                      Terminer la carrière ici, à {getAgeLabel(seasonIndex)} ans ? C'est définitif, tu ne pourras plus revenir sur scène après.
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <button onClick={() => setConfirmingRetire(false)} style={secondaryButtonStyle}>
                        Annuler
                      </button>
                      <button
                        onClick={finishCareer}
                        style={{
                          ...primaryButtonStyle(false),
                          background: "#B54B3F",
                          color: "#241C40",
                        }}
                      >
                        Confirmer
                      </button>
                    </div>
                  </div>
                )}

                <StatsPanel stats={stats} />
              </div>
            )}
          </div>
        )}

        {stage === "end" && stats && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700, marginBottom: 4 }}>{artistName}</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10.5, color: "#6B6285", letterSpacing: 2, marginBottom: 14 }}>
                CARRIÈRE TERMINÉE
              </div>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                <NoteRing value={legendNote} />
              </div>
              <div style={{ fontSize: 19, fontWeight: 700, fontFamily: "'Fraunces', serif" }}>{title}</div>
              <div style={{ fontSize: 13, color: "#57507A", marginTop: 4 }}>
                {background?.name} · {genre?.name}
              </div>
            </div>

            {noteSeries.length >= 2 && (
              <div
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E2DBEF",
                  borderRadius: 16,
                  padding: "14px 16px 8px",
                  marginBottom: 20,
                }}
              >
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#6B6285", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6 }}>
                  Trajectoire de carrière
                </div>
                <NoteSparkline points={noteSeries} fillWidth />
              </div>
            )}

            <div style={{ marginBottom: 20 }}>
              <h2 style={sectionTitleStyle}>Ta carte à partager</h2>
              <div
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E2DBEF",
                  borderRadius: 16,
                  padding: 10,
                  marginBottom: 12,
                  position: "relative",
                }}
              >
                <canvas
                  ref={shareCanvasRef}
                  style={{
                    width: "100%",
                    display: "block",
                    borderRadius: 10,
                    aspectRatio: "9 / 16",
                    opacity: shareCardReady ? 1 : 0,
                    transition: "opacity 0.3s ease",
                  }}
                />
                {!shareCardReady && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 10,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#8B81AC",
                      fontSize: 12.5,
                    }}
                  >
                    Génération de la carte...
                  </div>
                )}
              </div>
              <button onClick={downloadShareCard} disabled={!shareCardReady} style={primaryButtonStyle(!shareCardReady)}>
                📥 Télécharger l'image
              </button>
            </div>

            {challengeResult && (
              <div style={{ marginBottom: 20 }}>
                <h2 style={sectionTitleStyle}>Défis</h2>
                <div style={{ display: "grid", gap: 8 }}>
                  <ChallengeResultRow
                    label="Défi du jour"
                    passed={challengeResult.dailyPassed}
                    desc={challengeResult.dailyDesc}
                    extra={challengeResult.dailyPassed ? `🔥 ${challengeResult.streak} jour${challengeResult.streak > 1 ? "s" : ""} d'affilée` : null}
                  />
                  <ChallengeResultRow label="Défi de la semaine" passed={challengeResult.weeklyPassed} desc={challengeResult.weeklyDesc} />
                  {challengeResult.legendaryPassedNow && (
                    <ChallengeResultRow label="Défi légendaire" passed={true} desc={LEGENDARY_CHALLENGE.desc} />
                  )}
                </div>
              </div>
            )}

            <h2 style={sectionTitleStyle}>Profil final</h2>
            <StatsPanel stats={stats} />

            {bestMoment && (
              <div style={{ marginTop: 20 }}>
                <h2 style={sectionTitleStyle}>Moment marquant</h2>
                <div style={pressCardStyle}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#B8791F", letterSpacing: 2, marginBottom: 8 }}>
                    {bestMoment.age} ANS — {bestMoment.title.toUpperCase()}
                  </div>
                  <div style={{ fontSize: 14, lineHeight: 1.5 }}>{bestMoment.outcome}</div>
                </div>
              </div>
            )}

            <div style={{ marginTop: 20 }}>
              <h2 style={sectionTitleStyle}>
                Trophées ({unlockedBadgeIds.length}/{BADGES.length})
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {BADGES.map((b) => {
                  const unlocked = unlockedBadgeIds.includes(b.id);
                  const isNew = newlyUnlocked.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      style={{
                        border: isNew ? "1px solid #E8A33D" : "1px solid #E2DBEF",
                        background: unlocked ? "linear-gradient(180deg, rgba(232,163,61,0.08), rgba(232,163,61,0.02))" : "#F1EBDD",
                        borderRadius: 12,
                        padding: 12,
                        opacity: unlocked ? 1 : 0.4,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                        <span
                          style={{
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            border: `1.5px solid ${unlocked ? "#E8A33D" : "#C9C0DE"}`,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 10,
                            flexShrink: 0,
                          }}
                        >
                          {unlocked ? "★" : "?"}
                        </span>
                        <span style={{ fontSize: 12.5, fontWeight: 700, fontFamily: "'Fraunces', serif" }}>{b.name}</span>
                      </div>
                      {isNew && (
                        <div style={{ fontSize: 9.5, color: "#B8791F", fontFamily: "'Space Mono', monospace", letterSpacing: 1, marginBottom: 4 }}>
                          NOUVEAU
                        </div>
                      )}
                      <div style={{ fontSize: 11, color: "#6B6285", lineHeight: 1.4 }}>{b.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <h2 style={sectionTitleStyle}>Le parcours, saison par saison</h2>
              <div style={{ display: "grid", gap: 8 }}>
                {history.map((h, i) => (
                  <div key={i} style={{ fontSize: 12.5, color: "#57507A", borderLeft: "2px solid #D8CFEA", paddingLeft: 10 }}>
                    <span style={{ color: "#B8791F" }}>{h.age} ans</span> — {h.choiceLabel}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <h2 style={sectionTitleStyle}>Publier au classement</h2>
              {!scoreSubmitted ? (
                <div style={pressCardStyle}>
                  <div style={{ fontSize: 12.5, color: "#57507A", marginBottom: 10, lineHeight: 1.5 }}>
                    Ton pseudo sera visible publiquement dans le classement.
                  </div>
                  <input
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Ton pseudo"
                    maxLength={20}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #D8CFEA",
                      background: "#F7F2E6",
                      color: "#241C40",
                      fontFamily: "inherit",
                      fontSize: 13.5,
                      marginBottom: 10,
                    }}
                  />
                  <button
                    onClick={submitScore}
                    disabled={submittingScore || !playerName.trim()}
                    style={primaryButtonStyle(submittingScore || !playerName.trim())}
                  >
                    {submittingScore ? "Publication..." : "Publier ma Note"}
                  </button>
                </div>
              ) : (
                <div style={{ ...pressCardStyle, textAlign: "center" }}>
                  <div style={{ fontSize: 13, color: "#4F8F54" }}>✓ Ta Note est dans le classement.</div>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setStage("creation");
                setBackgroundId(null);
                setGenreId(null);
                setStats(null);
                setSeasonIndex(0);
                setSeasonEvent(null);
                setHistory([]);
                setPhase("choice");
                setLastOutcome(null);
                setUsedEvents([]);
                setNewlyUnlocked([]);
                setConfirmingRetire(false);
                setFateEventUsed(false);
                setPendingSeasonState(null);
                setActiveFateEvent(null);
                setScoreSubmitted(false);
                setSubmittingScore(false);
                setShareCardReady(false);
                setChallengeResult(null);
                setArtistName(randomArtistName(artistGender));
              }}
              style={{ ...primaryButtonStyle(false), marginTop: 28 }}
            >
              Nouvelle carrière
            </button>
          </div>
        )}
        </>
        )}

        <div style={{ marginTop: 32, textAlign: "center" }}>
          <a
            href="https://buy.stripe.com/7sY4gy79F29C1aY3TsdIA01"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-block",
              padding: "10px 20px",
              borderRadius: 10,
              border: "1px solid #E2DBEF",
              color: "#57507A",
              fontFamily: "'Space Mono', monospace",
              fontSize: 11.5,
              letterSpacing: 1,
              textDecoration: "none",
              textTransform: "uppercase",
            }}
          >
            ♥ Soutenir en faisant un don
          </a>
        </div>
      </div>
    </div>
  );
}

