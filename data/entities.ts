export type Entity = {
  id: string;
  name: string;
  category: "Lab" | "Big Tech" | "Investor" | "Accelerator" | "Platform" | "Ecosystem";
};

// The roster from the brief. "African tech ecosystem" is modeled as an ecosystem
// entity backed by several regional sources rather than one company.
export const ENTITIES: Entity[] = [
  { id: "openai", name: "OpenAI", category: "Lab" },
  { id: "anthropic", name: "Anthropic", category: "Lab" },
  { id: "google-ai", name: "Google AI", category: "Lab" },
  { id: "meta-ai", name: "Meta AI", category: "Lab" },
  { id: "xai", name: "xAI", category: "Lab" },
  { id: "microsoft", name: "Microsoft", category: "Big Tech" },
  { id: "amazon", name: "Amazon", category: "Big Tech" },
  { id: "stripe", name: "Stripe", category: "Big Tech" },
  { id: "yc", name: "Y Combinator", category: "Accelerator" },
  { id: "techstars", name: "Techstars", category: "Accelerator" },
  { id: "a16z", name: "a16z", category: "Investor" },
  { id: "sequoia", name: "Sequoia", category: "Investor" },
  { id: "benchmark", name: "Benchmark", category: "Investor" },
  { id: "product-hunt", name: "Product Hunt", category: "Platform" },
  { id: "hugging-face", name: "Hugging Face", category: "Platform" },
  { id: "african-tech", name: "African tech ecosystem", category: "Ecosystem" }
];

export function getEntity(id: string) {
  return ENTITIES.find((e) => e.id === id);
}
