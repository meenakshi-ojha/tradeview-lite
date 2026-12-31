import { LogoMark } from "@/components/layout/logo";

const LINKS = [
  { href: "https://github.com/meenakshi-ojha/tradeview-lite", label: "Source on GitHub" },
  { href: "https://meenakshiojha.com/projects/tradeview-lite", label: "How it was built" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 text-sm sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="flex max-w-xl gap-3">
          <LogoMark className="size-7 shrink-0" />
          <p className="text-muted-foreground">
            <span className="font-medium text-foreground">US stocks only, for learning only.</span> In Mock mode
            every price is simulated. Real mode shows delayed prices for US-listed companies from Financial
            Modeling Prep. Nothing here is investment advice.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
