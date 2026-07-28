export type TopicCategory = {
  label: string;
  topics: string[];
};

export const TOPIC_CATALOG: TopicCategory[] = [
  {
    label: "Nature & science",
    topics: [
      "Deep-sea bioluminescence",
      "Fungal networks",
      "Antarctic lichens",
      "Slime mould intelligence",
      "Tardigrade survival",
      "Volcanic lightning",
      "Cave-dwelling insects",
      "Bird migration navigation",
      "Quantum tunnelling",
      "Neutron star interiors",
    ],
  },
  {
    label: "History & culture",
    topics: [
      "Medieval bread laws",
      "Byzantine court rituals",
      "Silk Road trade tokens",
      "Victorian mourning jewellery",
      "Ancient Roman graffiti",
      "Shipwreck salvage law",
      "Cold War numbers stations",
      "Guild apprenticeship rules",
    ],
  },
  {
    label: "Sport & games",
    topics: [
      "F1 tyre strategy",
      "Curling stone geology",
      "Sumo stable traditions",
      "Chess endgame tablebases",
      "Tour de France domestiques",
      "Speedrunning glitches",
      "Cricket ball seam physics",
    ],
  },
  {
    label: "Design & making",
    topics: [
      "Typeface history",
      "Japanese joinery",
      "Bauhaus colour theory",
      "Vinyl mastering quirks",
      "Bridge cable engineering",
      "Neon sign bending",
      "Watch escapement design",
    ],
  },
  {
    label: "Food & everyday",
    topics: [
      "Sourdough microbiology",
      "Coffee processing methods",
      "Cheese rind ecosystems",
      "Chilli pepper genetics",
      "Supermarket shelf psychology",
      "Postage stamp printing errors",
      "Traffic light timing",
    ],
  },
];

export const ALL_TOPICS = TOPIC_CATALOG.flatMap((c) => c.topics);

export const TRENDING_TOPICS = [
  "Deep-sea bioluminescence",
  "F1 tyre strategy",
  "Medieval bread laws",
  "Typeface history",
  "Fungal networks",
];

export function searchTopics(query: string, limit = 8): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return TRENDING_TOPICS.slice(0, limit);

  const scored = ALL_TOPICS.map((topic) => {
    const t = topic.toLowerCase();
    let score = -1;
    if (t.startsWith(q)) score = 0;
    else if (t.includes(q)) score = 1;
    else if (q.split(/\s+/).every((word) => t.includes(word))) score = 2;
    return { topic, score };
  }).filter((s) => s.score >= 0);

  scored.sort((a, b) => a.score - b.score || a.topic.localeCompare(b.topic));
  return scored.slice(0, limit).map((s) => s.topic);
}
