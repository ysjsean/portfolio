import type { IconType } from "react-icons";
import {
  SiTypescript,
  SiJavascript,
  SiPython,
  SiReact,
  SiHtml5,
  SiCss3,
  SiNodedotjs,
  SiSpringboot,
  SiFlask,
  SiPostgresql,
  SiMysql,
  SiSqlite,
  SiOpencv,
  SiJest,
  SiGithub,
  SiGitlab,
  SiJira,
  SiConfluence,
} from "react-icons/si";
import { FaJava, FaServer, FaCode } from "react-icons/fa";
import { VscVscode } from "react-icons/vsc";
import { TbBrandCSharp, TbScan, TbFocus2 } from "react-icons/tb";
const icons: Record<string, [IconType, string]> = {
  TypeScript: [SiTypescript, "#3178c6"],
  JavaScript: [SiJavascript, "#efd334"],
  Python: [SiPython, "#4086be"],
  Java: [FaJava, "#ed753e"],
  "C#": [TbBrandCSharp, "#a565ce"],
  React: [SiReact, "#41c3ed"],
  HTML5: [SiHtml5, "#e76339"],
  CSS3: [SiCss3, "#398bdc"],
  "Node.js": [SiNodedotjs, "#66a950"],
  "Hapi.js": [FaServer, "#e79643"],
  "Spring Boot": [SiSpringboot, "#69af46"],
  Flask: [SiFlask, "var(--ink)"],
  PostgreSQL: [SiPostgresql, "#4889bd"],
  MySQL: [SiMysql, "#2585af"],
  SQLite: [SiSqlite, "#4cb6df"],
  YOLOv8: [TbFocus2, "#706df5"],
  OpenCV: [SiOpencv, "#4cb571"],
  Tesseract: [TbScan, "#488ad1"],
  Jest: [SiJest, "#bc526a"],
  GitHub: [SiGithub, "var(--ink)"],
  GitLab: [SiGitlab, "#ed682d"],
  Jira: [SiJira, "#3884ff"],
  Confluence: [SiConfluence, "#307ff8"],
  "VS Code": [VscVscode, "#2499df"],
};
export function SkillTags({
  items,
  active,
  select,
}: {
  items: string[];
  active?: string;
  select?: (name: string) => void;
}) {
  return (
    <ul className="skillTags">
      {items.map((name) => {
        const [Icon, color] = icons[name] ?? [FaCode, "var(--a)"];
        const label = (
          <>
            <Icon aria-hidden size={19} style={{ color }} />
            {name}
          </>
        );
        return (
          <li key={name}>
            {select ? (
              <button
                type="button"
                aria-pressed={name === active}
                onClick={() => select(name)}
              >
                {label}
              </button>
            ) : (
              label
            )}
          </li>
        );
      })}
    </ul>
  );
}
