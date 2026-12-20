export const questions = [
  { work: "Sailor Moon", question: "Comment s'appelle l'amie féline qui guide Usagi dans Sailor Moon ?", choices: ["Luna", "Kero", "Navi"], answer: 0, treasure: "Croissant lunaire", icon: "🌙", detail: "Luna accompagne Usagi Tsukino dans Sailor Moon." },
  { work: "The Legend of Zelda", question: "Dans The Legend of Zelda, quel héros part souvent sauver Hyrule ?", choices: ["Crono", "Link", "Cloud"], answer: 1, treasure: "Petite épée", icon: "🗡️", detail: "Link parcourt Hyrule dans The Legend of Zelda." },
  { work: "Les Simpson", question: "Dans Les Simpson, dans quelle ville vit la famille Simpson ?", choices: ["Springfield", "Hill Valley", "Twin Peaks"], answer: 0, treasure: "Donut rose", icon: "🍩", detail: "Homer et sa famille vivent à Springfield." },
  { work: "GoldenEye 007", question: "Quel agent incarne-t-on dans GoldenEye 007 sur Nintendo 64 ?", choices: ["Fox Mulder", "James Bond", "Jack O'Neill"], answer: 1, treasure: "Manette dorée", icon: "🎮", detail: "James Bond est l'agent 007 de GoldenEye 007." },
  { work: "Secret of Mana", question: "Dans Secret of Mana, quel arbre est lié à la magie du monde ?", choices: ["L'Arbre Mana", "L'Arbre Mojo", "L'Arbre de vie d'Asgard"], answer: 0, treasure: "Graine de mana", icon: "🌱", detail: "L'Arbre Mana est au cœur de Secret of Mana." },
  { work: "Final Fantasy VII", question: "Dans Final Fantasy VII, quelle arme Cloud porte-t-il au début de l'aventure ?", choices: ["La Gunblade", "La Buster Sword", "La Master Sword"], answer: 1, treasure: "Matière lumineuse", icon: "🔮", detail: "Cloud manie la Buster Sword dans Final Fantasy VII." },
  { work: "Dragon Ball", question: "Combien de Dragon Balls faut-il réunir pour invoquer Shenron ?", choices: ["Trois", "Sept", "Douze"], answer: 1, treasure: "Étoile du dragon", icon: "⭐", detail: "Les sept Dragon Balls permettent d'invoquer Shenron." },
  { work: "Cardcaptor Sakura", question: "Dans Cardcaptor Sakura, quelles cartes Sakura doit-elle récupérer ?", choices: ["Les cartes de Clow", "Les cartes Pokémon", "Les cartes Triple Triad"], answer: 0, treasure: "Carte étoilée", icon: "🃏", detail: "Sakura part à la recherche des cartes de Clow." },
  { work: "Stargate SG-1", question: "Dans Stargate SG-1, qui est l'archéologue et linguiste de l'équipe ?", choices: ["Daniel Jackson", "Dana Scully", "Doc Brown"], answer: 0, treasure: "Porte des étoiles", icon: "🌀", detail: "Daniel Jackson explore la galaxie avec SG-1." },
  { work: "Retour vers le futur", question: "Dans Retour vers le futur, quelle voiture Doc transforme-t-il en machine à voyager dans le temps ?", choices: ["Une DeLorean", "Une Batmobile", "Une Jeep"], answer: 0, treasure: "Convecteur temporel", icon: "⚡", detail: "La DeLorean de Doc Brown traverse le temps." },
  { work: "Jurassic Park", question: "Comment s'appelle le parc aux dinosaures créé par John Hammond ?", choices: ["Jurassic Park", "Westworld", "Crystal Lake"], answer: 0, treasure: "Œuf mystérieux", icon: "🥚", detail: "John Hammond est à l'origine de Jurassic Park." },
  { work: "Ghostbusters", question: "Dans Ghostbusters, que chassent les membres de l'équipe ?", choices: ["Des fantômes", "Des dinosaures", "Des Goa'uld"], answer: 0, treasure: "Piège spectral", icon: "👻", detail: "Les Ghostbusters traquent les fantômes à New York." },
  { work: "Pokémon", question: "Quel Pokémon électrique accompagne Sacha dans la série animée Pokémon ?", choices: ["Pikachu", "Salamèche", "Carapuce"], answer: 0, treasure: "Éclair de poche", icon: "✨", detail: "Pikachu voyage aux côtés de Sacha." },
  { work: "Tortues Ninja", question: "Quel aliment les Tortues Ninja affectionnent-elles particulièrement ?", choices: ["La pizza", "Le ramen", "Les donuts"], answer: 0, treasure: "Part de pizza", icon: "🍕", detail: "Les Tortues Ninja sont célèbres pour leur amour de la pizza." },
  { work: "X-Files", question: "Dans X-Files, quels agents du FBI enquêtent sur les affaires non classées ?", choices: ["Mulder et Scully", "Marty et Doc", "Spike et Jet"], answer: 0, treasure: "Dossier mystérieux", icon: "📁", detail: "Fox Mulder et Dana Scully enquêtent dans X-Files." },
  { work: "Matrix", question: "Dans Matrix, quel personnage propose à Neo de choisir entre deux pilules ?", choices: ["Morpheus", "Gandalf", "Teal'c"], answer: 0, treasure: "Code vert", icon: "💚", detail: "Morpheus présente le choix à Neo dans Matrix." },
  { work: "Cowboy Bebop", question: "Comment s'appelle le vaisseau de Spike Spiegel et de ses compagnons chasseurs de primes ?", choices: ["Bebop", "Enterprise", "Moya"], answer: 0, treasure: "Étoile filante", icon: "🌠", detail: "Spike et ses compagnons voyagent à bord du Bebop." },
  { work: "Super Mario", question: "Dans Super Mario, quel est le prénom du frère de Mario ?", choices: ["Luigi", "Sonic", "Yoshi"], answer: 0, treasure: "Champignon", icon: "🍄", detail: "Luigi est le frère de Mario." },
  { work: "Sonic", question: "Dans les jeux Sonic, quel animal bleu est le héros ?", choices: ["Un hérisson", "Un renard", "Un plombier"], answer: 0, treasure: "Anneau brillant", icon: "💍", detail: "Sonic est un hérisson bleu." },
  { work: "Power Rangers", question: "Dans Power Rangers, comment s'appellent les grandes machines pilotées par les héros ?", choices: ["Les Zords", "Les Stargates", "Les chocobos"], answer: 0, treasure: "Éclair d'énergie", icon: "🔶", detail: "Les Power Rangers pilotent des Zords." }
];

export const secretCode = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const secretCodes = [secretCode, [...secretCode.slice(0, -2), "a", "b"]];
export function advanceCode(previous, key) {
  const entered = [...previous, key].slice(-secretCode.length);
  for (let length = entered.length; length > 0; length--) {
    const sequence = entered.slice(-length);
    if (secretCodes.some(candidate => sequence.every((value, index) => value === candidate[index]))) {
      return { sequence, unlocked: length === secretCode.length };
    }
  }
  return { sequence: [], unlocked: false };
}
export function readProgress(value) {
  const data = value && typeof value === "object" ? value : {};
  return {
    score: Number.isSafeInteger(data.score) && data.score >= 0 ? Math.min(data.score, 999999) : 0,
    found: Array.isArray(data.found) ? [...new Set(data.found.filter(i => Number.isInteger(i) && i >= 0 && i < questions.length))] : [],
    secret: data.secret === true
  };
}
