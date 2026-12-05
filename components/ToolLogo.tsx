import {
  siOpenjdk, siPython, siSpringboot, siFastapi, siSqlalchemy, siPostgresql, siApachekafka,
  siLanggraph, siLangchain, siD3, siDocker, siKubernetes, siGithubactions, siFlyway, siGit,
  siReact, siTypescript, siJunit5, siPytest, siHtml5,
} from "simple-icons";

type SI = { path: string; hex: string };
const map: Record<string, SI> = {
  Java: siOpenjdk, Python: siPython, "Spring Boot": siSpringboot, FastAPI: siFastapi, SQLAlchemy: siSqlalchemy,
  PostgreSQL: siPostgresql, "Apache Kafka": siApachekafka, LangGraph: siLanggraph, LangChain: siLangchain,
  "D3.js": siD3, Docker: siDocker, Kubernetes: siKubernetes, "GitHub Actions": siGithubactions, Flyway: siFlyway,
  Git: siGit, "React.js": siReact, TypeScript: siTypescript, JUnit: siJunit5, pytest: siPytest, "HTML/CSS": siHtml5,
};

// Brand marks come from Simple Icons (CC0). Tools without a mark get a short monogram.
const mono: Record<string, string> = {
  "REST APIs": "{ }", ReAct: "Re", "Tool calling": "fx", RAG: "RAG", "OpenAI API": "AI", Chroma: "Ch",
  Pinecone: "Pc", "AWS EC2": "EC2", "AWS RDS": "RDS", JavaFX: "Fx", "Agile/Scrum": "↻",
};

function lum(hex: string) {
  const n = parseInt(hex, 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

export default function ToolLogo({ name, dark }: { name: string; dark?: boolean }) {
  const icon = map[name];
  if (!icon) return <span className="mono-glyph">{mono[name] ?? name.slice(0, 2)}</span>;
  let fill = `#${icon.hex}`;
  if (dark && lum(icon.hex) < 0.25) fill = "#f1f1ef";
  if (!dark && lum(icon.hex) > 0.85) fill = "#171719";
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
      <path d={icon.path} fill={fill} />
    </svg>
  );
}
