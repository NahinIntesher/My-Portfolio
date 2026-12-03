import type { PortfolioContent } from "./content-defaults";
import type { ResearchItem } from "./data";

type ResearchUpdate = Pick<ResearchItem, "title" | "desc"> & { short: string; methods: string[] };

export const researchUpdates: Record<string, ResearchUpdate & { findings: string; limits: string }> = {
  "ai-awareness": {
    title: "Bridging the Gap: Towards Building AI Awareness Among Vulnerable Populations",
    short: "Participatory research on how older adults and adolescents perceive AI-generated media.",
    desc: "The study examined how adults aged 55+ and participants aged 11–18 perceive synthetic media. Interviews and surveys informed a mobile AI-awareness tool. I contributed to training, validation and mobile integration for its DeepShield detector.",
    methods: ["Participatory design, interviews and surveys", "Swin-Small for visual features, DCT for frequency features and a Temporal Transformer for across-frame patterns", "Validation on Celeb-DF v2"],
    findings: "The selected detector achieved 0.8505 ROC-AUC and 89.13% accuracy at a threshold of 0.5 on 6,529 Celeb-DF v2 validation videos.",
    limits: "The report calls for validation on additional datasets and user feedback on the usefulness of explanations and the awareness tool.",
  },
  nutrisight: {
    title: "NutriSight: Food Recognition & Nutrition Estimation System",
    short: "Multi-food recognition and meal-level nutrition estimation from a photo.",
    desc: "NutriSight segments foods in a meal photo, revisits uncertain labels and estimates meal-level nutrition. The prototype uses an Expo client and a FastAPI backend.",
    methods: ["YOLO26n-Seg for food detection and segmentation", "Confidence gating with ViT-LSTM for uncertain labels", "ViT-Small trained on Nutrition5k for meal-level nutrient regression"],
    findings: "The recognition refinement achieved 0.9007 F1 using custom IoU matching. The separate meal-level nutrition regression achieved 18.05 aggregate test MAE.",
    limits: "The modules were evaluated separately. The recognition score is specific to the matching protocol and does not establish an end-to-end improvement over the detector baseline.",
  },
  "ai-assisted-parenting": {
    title: "AI-Assisted Parenting: CareNest",
    short: "A qualitative study of parental workload, trust and emotional comfort with AI.",
    desc: "CareNest is a prototype co-designed with caregivers of children aged 0–10. It brings together daily routines, growth and vaccination tracking, and explainable guidance.",
    methods: ["Five parent interviews and 19 survey responses", "Thematic analysis and co-design", "Qualitative usability evaluation with caregivers"],
    findings: "The evaluation explored ease of use, trust and emotional comfort. The study identified reliability, transparency, privacy and emotional sensitivity as design concerns.",
    limits: "The work is a small qualitative prototype study. Its results describe caregiver experiences in that setting.",
  },
  "int8-quantization": {
    title: "Robustness–Efficiency Trade-offs of INT8 Quantization on Edge Devices",
    short: "How model compression affects accuracy, robustness and inference on edge hardware.",
    desc: "The study compares FP32, INT8 post-training quantization and INT8 quantization-aware training for TinyCNN and MobileNetV2. It also investigates INT8-RPTQ, a degradation-aware calibration approach.",
    methods: ["CIFAR-10 for clean accuracy and CIFAR-10-C for corruption robustness", "Compare model size and CPU inference latency", "Test post-training calibration using degraded images"],
    findings: "The study evaluates deployment trade-offs jointly across clean accuracy, corruption robustness, model size and inference latency.",
    limits: "The comparisons are tied to the two model architectures, datasets and evaluation setups described in the report.",
  },
  "mcp-security": {
    title: "A Survey on Model Context Protocol (MCP) Security",
    short: "A survey and small pilot study of safeguards at the boundary between agents and tools.",
    desc: "The report compares four approaches to permissions, information flows, tool metadata and message provenance. It separates published findings, earlier project results and a new synthetic pilot.",
    methods: ["Comparative literature review of AgentBound, SAMOS, MCPShield and Breaking the Protocol", "48-case pilot using labelled synthetic inputs", "Compare evaluation scope and metrics across evidence sources"],
    findings: "In the synthetic pilot, the permission guard flagged 9 of 12 unsafe requests and blocked 2 of 12 benign requests.",
    limits: "The pilot uses synthetic examples and does not establish how well the safeguards generalise to real deployments.",
  },
};

const projectLinks: Record<string, [string, string]> = {
  deepshield: ["https://github.com/NahinIntesher/deepshield", "https://deepshield.nahin.com.bd/"],
  diganta: ["https://github.com/NahinIntesher/diganta", "https://diganta.kodofact.com"],
  jiggasha: ["https://github.com/NahinIntesher/Jiggasha", "https://jiggasha.nahin.com.bd"],
  discoveryou: ["https://github.com/NahinIntesher/DiscoverYou", "https://uddepto.kodofact.com"],
  talkie: ["https://github.com/NahinIntesher/Talkie", "https://talkie.kodofact.com"],
  vitkotika: ["https://github.com/nurulalamador/Vitkotika", "https://kodofact.com/vitkotika/"],
};

const newProjects = [
  { name:"Talkie", slug:"talkie", subtitle:"Messaging, calls and meetings", description:"Built a messaging platform with end-to-end encrypted chats, group conversations and LiveKit-powered audio and video calls and meetings." },
  { name:"Vitkotika", slug:"vitkotika", subtitle:"Multiplayer classic mini-games", description:"Developed a multiplayer game offering a collection of classic mini-games." },
];

export function refreshAcademicContent(content: PortfolioContent): PortfolioContent {
  // Fill new editor fields for older snapshots, including snapshots that already
  // received the academic refresh. An explicitly empty field stays empty.
  const withResearchFields = content.researchDetails.map(entry => {
    if (entry.findings !== undefined && entry.limits !== undefined) return entry;
    const notes = Object.hasOwn(researchUpdates, entry.slug) ? researchUpdates[entry.slug] : undefined;
    return { ...entry, findings: entry.findings ?? notes?.findings ?? "", limits: entry.limits ?? notes?.limits ?? "" };
  });
  if (content.academicUpdate === "2026-12") {
    return withResearchFields.some((entry, index) => entry !== content.researchDetails[index])
      ? { ...content, researchDetails: withResearchFields }
      : content;
  }
  const researchDetails = withResearchFields.map(entry => {
    const update = Object.hasOwn(researchUpdates, entry.slug) ? researchUpdates[entry.slug] : undefined;
    if (!update) return entry;
    const { title, short, desc, methods } = update;
    return { ...entry, title, short, desc, methods };
  });
  const projectDetails = content.projectDetails.map(entry => {
    const links = projectLinks[entry.slug];
    const newCover = newProjects.some(project => project.slug === entry.slug)
      ? `/covers/${entry.slug}.jpg` : "";
    return links ? { ...entry, githubLink:links[0], demo:links[1], cover:entry.cover || newCover } : entry;
  });
  for (const project of newProjects) {
    if (projectDetails.some(entry => entry.slug === project.slug)) continue;
    const [githubLink, demo] = projectLinks[project.slug];
    projectDetails.push({ ...project, title:project.name, githubLink, demo, cover:`/covers/${project.slug}.jpg`, date:"2026",
      technologies:["Next.js", "Flutter", "Node.js", "MySQL", ...(project.slug === "talkie" ? ["LiveKit"] : [])],
      category:"Personal", pipelineImage:"", pipelineCaption:"", gallery:[] });
  }
  return {
    ...content,
    academicUpdate: "2026-12",
    profile: { ...content.profile, role:"Aspiring Educator in Computer Science & Engineering" },
    heroBio: "My research studies how people understand AI-generated media. I teach programming and build computer vision systems.",
    teaching: content.teaching.map(entry => entry.role === "Undergraduate Teaching Assistant"
      ? { ...entry, period:"2023 - 2026" }
      : entry.role === "Academic Instructor" ? { ...entry, points:["Teach students in grades 9–12 and explain concepts through practical examples."] } : entry),
    researchDetails,
    publications: content.publications.map(entry => {
      const slug = ["ai-awareness", "nutrisight", "mcp-security", "int8-quantization"][Number(entry.id.slice(1)) - 1];
      const update = researchUpdates[slug];
      return update ? { ...entry, title:update.title, abstract:update.desc,
        bibtex:entry.bibtex.replace(entry.title, update.title) } : entry;
    }),
    projectDetails,
  };
}
