type SyntaxLanguage = "typescript" | "dotenv"

const TOKEN_PATTERN =
  /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|from|export|const|function|return|async|await|as)\b|\b(?:process|env|createVntezAuthHandler|createVntezJwtVerifier|initializeApp|getAuth|getAnalytics|GET|POST)\b|\b(?:true|false|null|undefined)\b|\b\d+\b|[{}()[\].,:;!?])/g
const TOKEN_MATCHER = new RegExp(TOKEN_PATTERN.source)

function tokenClass(token: string): string {
  if (token.startsWith("//")) return "text-slate-400 italic"
  if (/^["'`]/.test(token)) return "text-emerald-300"
  if (/^(import|from|export|const|function|return|async|await|as)$/.test(token)) {
    return "text-violet-300"
  }
  if (/^(process|env|createVntezAuthHandler|createVntezJwtVerifier|initializeApp|getAuth|getAnalytics|GET|POST)$/.test(token)) {
    return "text-sky-300"
  }
  if (/^(true|false|null|undefined|\d+)$/.test(token)) {
    return "text-amber-300"
  }
  if (/^[{}()[\].,:;!?]$/.test(token)) return "text-slate-200"
  return "text-slate-50"
}

function highlightTypeScript(line: string) {
  return line.split(TOKEN_PATTERN).map((token, index) =>
    TOKEN_MATCHER.test(token) ? (
      <span key={`${index}-${token}`} className={tokenClass(token)}>
        {token}
      </span>
    ) : (
      token
    )
  )
}

function highlightDotenv(line: string) {
  const separator = line.indexOf("=")
  if (separator < 0) return <span className="text-slate-400">{line}</span>
  return (
    <>
      <span className="text-sky-300">{line.slice(0, separator)}</span>
      <span className="text-slate-200">=</span>
      <span className="text-emerald-300">{line.slice(separator + 1)}</span>
    </>
  )
}

export function SyntaxHighlightedCode({
  source,
  language,
}: {
  source: string
  language: SyntaxLanguage
}) {
  return (
    <pre className="overflow-x-auto bg-[#0d1727] px-4 py-4 font-mono text-[13.5px] leading-6.5 text-slate-50 selection:bg-blue-400/30 sm:text-[14px]">
      <code>
        {source.split("\n").map((line, index) => (
          <span key={index} className="flex min-h-6.5 whitespace-pre">
            <span
              aria-hidden="true"
              className="mr-5 inline-block w-5 shrink-0 select-none text-right text-slate-400/70"
            >
              {index + 1}
            </span>
            <span>
              {language === "dotenv"
                ? highlightDotenv(line)
                : highlightTypeScript(line)}
            </span>
          </span>
        ))}
      </code>
    </pre>
  )
}
