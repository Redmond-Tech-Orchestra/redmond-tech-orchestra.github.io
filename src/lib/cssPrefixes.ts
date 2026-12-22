/**
 * CSS properties whose standard and -webkit- forms must both reach the built CSS.
 * Safari before 18 only supports `-webkit-backdrop-filter`, and the CSS
 * minifier has dropped the standard form before, which turns off the blur in
 * Chrome, Edge and Firefox.
 */
const PAIRED_PROPERTIES = ["backdrop-filter"];

/**
 * Rules in built CSS that declare only one form of a paired property. Each
 * entry is `<selector>: <declared property>`. Only innermost rule blocks are
 * checked, so rules nested in @media and other at-rules are included.
 */
export function findUnpairedPrefixes(css: string): string[] {
  const problems: string[] = [];
  for (const [, selector, body] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const properties = new Set(
      body.split(";").map((declaration) => declaration.split(":")[0].trim().toLowerCase()),
    );
    for (const property of PAIRED_PROPERTIES) {
      const standard = properties.has(property);
      const prefixed = properties.has(`-webkit-${property}`);
      if (standard !== prefixed) {
        problems.push(`${selector.trim()}: ${standard ? property : `-webkit-${property}`}`);
      }
    }
  }
  return problems;
}
