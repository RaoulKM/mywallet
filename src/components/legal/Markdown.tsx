import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Minimal Markdown renderer for the legal documents (headings, paragraphs, lists, tables,
 * **bold**, `code` and [links](/path)). The sources are ours, so no HTML is accepted.
 */
export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function inline(text: string, key = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[2]) out.push(<strong key={k} className="font-semibold text-ink">{inline(m[2], k)}</strong>);
    else if (m[3]) out.push(<em key={k}>{m[3]}</em>);
    else if (m[4]) out.push(<code key={k} className="rounded-md bg-field px-1.5 py-0.5 font-mono text-[0.88em] text-forest">{m[4]}</code>);
    else if (m[5])
      out.push(
        m[6].startsWith("/") ? (
          <Link key={k} href={m[6]} className="font-semibold text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand">
            {m[5]}
          </Link>
        ) : (
          <a key={k} href={m[6]} target="_blank" rel="noreferrer" className="font-semibold text-brand underline underline-offset-2">
            {m[5]}
          </a>
        ),
      );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function cells(row: string) {
  return row.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
}

export function headings(body: string) {
  return body
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => ({ id: slugify(l.slice(3)), text: l.slice(3).replace(/\*\*/g, "") }));
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        const k = `b${i}`;
        if (b.startsWith("## ")) {
          const t = b.slice(3);
          return (
            <h2 key={k} id={slugify(t)} className="font-display mt-10 scroll-mt-28 border-t border-line pt-8 text-[24px] font-bold text-forest first:mt-0 first:border-0 first:pt-0">
              {inline(t, k)}
            </h2>
          );
        }
        if (b.startsWith("### ")) return <h3 key={k} className="mt-6 text-[18px] font-bold text-forest">{inline(b.slice(4), k)}</h3>;
        if (lines.every((l) => l.startsWith("|"))) {
          const [head, , ...rows] = lines;
          return (
            <div key={k} className="my-5 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[480px] text-left text-[14.5px]">
                <thead className="bg-[#F6F9F7]">
                  <tr>
                    {cells(head).map((c, j) => (
                      <th key={j} className="px-4 py-3 text-[12.5px] font-bold tracking-wide text-muted uppercase">
                        {inline(c, `${k}h${j}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, ri) => (
                    <tr key={ri} className="border-t border-line align-top">
                      {cells(r).map((c, j) => (
                        <td key={j} className={j === 0 ? "px-4 py-3 font-semibold text-ink" : "px-4 py-3 text-ink/85"}>
                          {inline(c, `${k}r${ri}c${j}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (lines.every((l) => /^- /.test(l)))
          return (
            <ul key={k} className="my-4 flex flex-col gap-2 pl-1">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3 leading-relaxed">
                  <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  <span>{inline(l.slice(2), `${k}l${j}`)}</span>
                </li>
              ))}
            </ul>
          );
        if (lines.every((l) => /^\d+\. /.test(l)))
          return (
            <ol key={k} className="my-4 flex flex-col gap-2.5">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3 leading-relaxed">
                  <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[12.5px] font-bold text-brand">{j + 1}</span>
                  <span>{inline(l.replace(/^\d+\. /, ""), `${k}o${j}`)}</span>
                </li>
              ))}
            </ol>
          );
        if (b.startsWith("> "))
          return (
            <blockquote key={k} className="my-5 rounded-2xl border-l-4 border-gold bg-gold-soft px-5 py-4 text-ink">
              {inline(b.slice(2), k)}
            </blockquote>
          );
        return (
          <p key={k} className="my-4 leading-relaxed">
            {lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {inline(l, `${k}p${j}`)}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}
