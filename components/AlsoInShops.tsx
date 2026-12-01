import { shopProductLinks } from "@/lib/shopProductLinks";

/** "Also available at" links to the same product on www.vercajch.eu and
 * www.rezbarskenaradie.sk. Both shops are Slovak, so the links are shown on
 * the Slovak site only. `eshopUrl` is the eshop.marosko.sk product URL. */
export default function AlsoInShops({
  eshopUrl,
  locale,
  compact = false,
}: {
  eshopUrl?: string;
  locale: string;
  compact?: boolean;
}) {
  if (locale !== "sk" || !eshopUrl) return null;
  const id = eshopUrl.match(/\/p\/(\d+)\//)?.[1];
  const links = id ? shopProductLinks[id] : undefined;
  if (!links || (!links.vercajch && !links.rezbarske)) return null;

  const items = [
    links.vercajch && { href: links.vercajch, label: "vercajch.eu" },
    links.rezbarske && { href: links.rezbarske, label: "rezbarskenaradie.sk" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <p className={compact ? "mt-2 text-xs text-gray-500 text-center" : "text-sm text-gray-600 mb-4"}>
      {compact ? "Aj na: " : "Tento produkt kúpite aj na "}
      {items.map((item, i) => (
        <span key={item.href}>
          {i > 0 && (compact ? " · " : " a ")}
          <a href={item.href} target="_blank" rel="noopener" className="text-amber-700 hover:underline">
            {item.label}
          </a>
        </span>
      ))}
      {compact ? "" : "."}
    </p>
  );
}
