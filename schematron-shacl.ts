// A shape is usable only when both the focus selector and the entire test
// have a meaning on the element-per-node projection described in USAGE.md.
export type Check = {
  target: 'sh:targetSubjectsOf' | 'sh:targetClass';
  focus: string;
  path: string;
  min?: number;
  max?: number;
  value?: string;
  pattern?: string;
  qualifier?: { type: string; attribute: string; value: string };
};

export function compileCheck(context: string, test: string, report: boolean,
  term: (name: string) => string | undefined): Check | string {
  const attribute = context.match(/^\*\[@([\w.-]+:[\w.-]+)\]$/)?.[1];
  const element = context.match(/^[\w.-]+:[\w.-]+$/)?.[0];
  const focus = term(attribute ?? element ?? '');
  if (!focus) return 'XML context requires XPath selection';
  const target = attribute ? 'sh:targetSubjectsOf' : 'sh:targetClass';

  const presence = test.match(/^@([\w.-]+:[\w.-]+)$/) ?? test.match(/^\.\[@([\w.-]+:[\w.-]+)\]$/);
  const absence = test.match(/^not\(\s*@([\w.-]+:[\w.-]+)\s*\)$/);
  if (presence || absence) {
    const path = term((presence ?? absence)![1]);
    if (!path) return 'Unknown attribute namespace';
    return { target, focus, path, ...(Boolean(absence) !== report ? { max: 0 } : { min: 1 }) };
  }
  if (report) return 'Positive report requires an inverted test';

  const equality = test.match(/^@([\w.-]+:[\w.-]+)\s*=\s*(['"])([^'"]*)\2$/);
  if (equality) {
    const path = term(equality[1]);
    if (path) return { target, focus, path, value: equality[3] };
  }
  const matches = test.match(/^matches\(\s*@([\w.-]+:[\w.-]+)\s*,\s*(['"])([^'"]+)\2\s*\)$/);
  // A missing attribute is not tested by sh:pattern. Require the same
  // attribute in the selector, and do not lower compound XPath expressions.
  if (matches && attribute === matches[1] &&
      (/^\^[0-9.]+\(\\?-\.\{1,23\}\)\?\$$/.test(matches[3]) || matches[3] === '[0-9]{4}-[0-9]{2}-[0-9]{2}$')) {
    return { target, focus, path: focus, pattern: matches[3].replace('(\\-', '(-') };
  }

  const count = test.match(/^count\(\.\/([\w.-]+:[\w.-]+)\[@([\w.-]+:[\w.-]+)=(['"])([^'"]+)\3\]\)\s*(=|<=|>=)\s*(\d+)$/);
  if (count) {
    const type = term(count[1]);
    const key = term(count[2]);
    const n = Number(count[6]);
    if (type && key && Number.isSafeInteger(n)) {
      return { target, focus, path: 'ismsch:child', qualifier: { type, attribute: key, value: count[4] },
        min: count[5] === '<=' ? undefined : n, max: count[5] === '>=' ? undefined : n };
    }
  }
  return 'Test requires native Schematron evaluation';
}
