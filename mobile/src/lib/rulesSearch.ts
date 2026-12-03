import { normText } from "./search";

export type RuleSearchItem = {
  merchant_normalized?: string | null;
  preferred_category_id?: string | null;
};

export type RuleCategory = {
  id: string;
  label?: string | null;
};

/**
 * Filtra reglas por merchant_normalized y por el label de su categoría destino.
 * Tolerante a null y a acentos/mayúsculas (vía normText). Una query vacía
 * devuelve todas las reglas; cada token debe aparecer en el haystack.
 */
export function filterRules<T extends RuleSearchItem>(
  rules: T[],
  query: string,
  categories: RuleCategory[] = [],
): T[] {
  const tokens = normText(query ?? "")
    .split(" ")
    .filter(Boolean);
  if (tokens.length === 0) return rules;

  const labelById = new Map<string, string>();
  for (const cat of categories) {
    if (cat?.id) labelById.set(cat.id, cat.label ?? "");
  }

  return rules.filter((rule) => {
    const categoryId = rule.preferred_category_id ?? "";
    const haystack = `${normText(rule.merchant_normalized ?? "")} ${normText(
      labelById.get(categoryId) ?? categoryId,
    )}`;
    return tokens.every((tok) => haystack.includes(tok));
  });
}
