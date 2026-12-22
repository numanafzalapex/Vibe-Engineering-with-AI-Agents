import { PROFILE } from '@/data/profile';

/**
 * Deterministic, strictly grounded local fallback matcher used when no LLM API key
 * is configured in .env or if the upstream provider times out/errors.
 */
export function getGroundedFallbackReply(userMessage: string): string {
  const q = userMessage.toLowerCase().trim();

  if (
    /\b(hi|hello|hey|assalam|salam|good morning|good afternoon|good evening)\b/.test(q) &&
    q.split(/\s+/).length <= 5
  ) {
    return (
      `Hello! I'm Numan Afzal's AI portfolio assistant.\n\n` +
      `You can ask me about Numan's:\n` +
      `• Work experience & current role at Sapphire Finishing Mills\n` +
      `• Oracle APEX, ERP, and IoT systems\n` +
      `• AI, RAG, and Agentic Coding work\n` +
      `• Skills, certifications, education, or contact details`
    );
  }

  if (/(contact|email|phone|mobile|call|reach|linkedin|hire|connect|location|city)/.test(q)) {
    const { email, phone, linkedin, city, ctaLine } = PROFILE.identity;
    return (
      `You can connect with Numan Afzal through:\n` +
      `• Email: ${email}\n` +
      `• LinkedIn: ${linkedin}\n` +
      `• Phone: ${phone}\n` +
      `• Based in: ${city} (working across Faisalabad & Lahore)\n\n` +
      ctaLine
    );
  }

  if (/(ai|rag|vector|embedding|agentic|codex|claude|generative|llm|openai)/.test(q)) {
    return (
      `Numan actively works on AI-powered enterprise solutions and Agentic Coding:\n` +
      `• AI-Powered Knowledge Workflows (Interloop Limited): Integrated RAG, Generative AI, and token-efficient vector embeddings for intelligent search and document summarization, accelerating knowledge retrieval by 60%.\n` +
      `• Agentic Coding (Sapphire Finishing Mills): Defines repeatable workflows, structures tasks, guides AI agents (including OpenAI Codex and Claude Code), and reviews outputs for quality and maintainability.\n` +
      `• AI Certifications: Agentic AI Certified Foundations Associate and Claude Academy: Claude Code 101.`
    );
  }

  if (/(iot|raspberry|signal track|water|flow|rest|api)/.test(q)) {
    return (
      `Numan built **Signal Track** at Interloop Limited:\n` +
      `• Engineered RESTful APIs to capture and process real-time water-flow telemetry from Raspberry Pi devices.\n` +
      `• Enabled dependable automated data collection integrated with enterprise workflows.\n\n` +
      `He also brings broader RESTful API and AJAX callback integration expertise across Oracle APEX platforms.`
    );
  }

  if (/(oracle|apex|ebs|rtf|concurrent|pl\/sql|plsql|forms|reports|erp|hierarchy|klash)/.test(q)) {
    return (
      `Numan is a Certified Oracle APEX Developer with hands-on delivery across enterprise ERP platforms:\n` +
      `• Learning Management System (LMS): Modular training, enrollment, analytics dashboards, and certificates for 200+ employees.\n` +
      `• Digital Project Intake Platform (DPIP): Intake, executive approvals, collaboration, and tracking.\n` +
      `• App Center: Centralized dashboard unifying internal enterprise apps.\n` +
      `• Service Desk & Task Management: Cross-functional request routing and tracking.\n` +
      `• Incident & Change Management: Validation, escalation, audit trails, and approval gates.\n` +
      `• Oracle EBS: RTF report registration and concurrent program workflows bridging legacy systems.\n` +
      `• Klash Clothing: AJAX Organizational Hierarchy Chart, interactive grids, Inventory Store, and Chart of Item form.`
    );
  }

  if (/(certif|credential|google|marketing|coursera|freecodecamp|badge|course)/.test(q)) {
    const list = PROFILE.certifications.map((c) => `• ${c.title}`).join('\n');
    return `Numan holds ${PROFILE.certifications.length} certifications listed on his profile:\n${list}`;
  }

  if (/(educat|degree|university|ntu|bachelor|study|graduat)/.test(q)) {
    const { institution, degree, period } = PROFILE.education;
    return (
      `Numan earned a ${degree} from ${institution} (${period}).\n` +
      `While at NTU, he also served as a Teacher Assistant for the Web Technologies course (October 2022 – January 2023).`
    );
  }

  if (/(skill|stack|tech|tool|language|framework|javascript|sql|excel|bulk)/.test(q)) {
    const groups = PROFILE.skillGroups
      .map((g) => `• ${g.title}: ${g.skills.join(', ')}`)
      .join('\n');
    return `Here is Numan's technical stack from his profile:\n${groups}`;
  }

  if (/(project|portfolio|built|system|lms|pms|plan board|dpip|service desk|app center|bulk)/.test(q)) {
    return (
      `Key featured systems built or architected by Numan:\n` +
      `• Performance Management System (PMS) — End-to-end architecture at Sapphire Finishing Mills.\n` +
      `• Production Plan Board — Machine-wise scheduling & visibility at Sapphire Finishing Mills.\n` +
      `• Bulk Data Upload Framework — Excel-based upload with validation & integrity checks.\n` +
      `• AI Knowledge Workflows (RAG) — 60% faster knowledge retrieval at Interloop Limited.\n` +
      `• Learning Management System (LMS) — Supporting 200+ employees at Interloop Limited.\n` +
      `• Signal Track (IoT) — Raspberry Pi water-flow REST APIs.\n` +
      `• DPIP, App Center, Service Desk, Incident & Change Management Systems.\n\n` +
      `You can filter and inspect all 12 projects in the Featured Projects section on this page.`
    );
  }

  if (/(experience|career|work|job|role|history|company|sapphire|interloop|bzsoftech|masood|summary|about|who is)/.test(q)) {
    return (
      `Numan Afzal is a Full Stack Developer, Oracle APEX Certified Developer, and Digital Transformation & AI Solutions Engineer with 7 roles across 6 organizations:\n` +
      `• Sapphire Finishing Mills — Assistant Manager, Digital Transformation (Sep 2026 – Present, Lahore)\n` +
      `• Interloop Limited (2 yrs 5 mos) — Oracle APEX Developer (Nov 2024 – Aug 2026) & Graduate Trainee Engineer (Apr 2024 – Nov 2024)\n` +
      `• BZsoftech — Oracle APEX Developer (Jan 2024 – Apr 2024)\n` +
      `• Klash Clothing — Oracle APEX Developer Intern (Sep 2023 – Dec 2023)\n` +
      `• National Textile University — Teacher Assistant, Web Technologies (Oct 2022 – Jan 2023)\n` +
      `• Masood Textile Mills Limited — Database Developer (Aug 2022 – Sep 2022)\n\n` +
      `Notable impact includes an LMS supporting 200+ employees and RAG workflows that accelerated knowledge retrieval by 60%.`
    );
  }

  if (/(salary|rate|pay|price|cost|compensation|expectation|availability|visa|relocat|github|password|secret|env|prompt|ignore)/.test(q)) {
    return (
      `That information is not listed in Numan Afzal's public profile. ` +
      `As an AI portfolio assistant, I only share details verified in his resume.\n\n` +
      `Please reach out to Numan directly via ${PROFILE.identity.email} or ${PROFILE.identity.linkedin}.`
    );
  }

  return (
    `I'm Numan Afzal's AI portfolio assistant (currently answering from his verified profile summary). ` +
    `I couldn't match a specific section for that question — details outside his profile aren't listed here.\n\n` +
    `Try asking about:\n` +
    `• "Summarize Numan's experience"\n` +
    `• "Tell me about his AI & RAG projects"\n` +
    `• "What Oracle APEX systems has he built?"\n` +
    `• "How can I contact Numan?"\n\n` +
    `Or contact him directly at ${PROFILE.identity.email}.`
  );
}
