import { createHash } from 'node:crypto';
import fs from 'node:fs';
import xml2js from 'xml2js';

export type Constraint = {
  id: string;
  pattern: string;
  patternUri: string;
  context: string;
  test: string;
  kind: string;
  severity: string;
  template: boolean;
  status: string;
  reason?: string;
};

export function digest(bytes: Buffer) {
  return createHash('sha256').update(bytes).digest('hex');
}

// Match the *published* ISO Schematron skeleton's dispatch modes, rather
// than inferring coverage from file names or the number of generated shapes.
export async function readValidator(file: string, relativePath: string) {
  const bytes = fs.readFileSync(file);
  const xml = await xml2js.parseStringPromise(bytes, { explicitChildren: true, preserveChildrenOrder: true });
  const templates = xml['xsl:stylesheet']['xsl:template'];
  const modes = new Map<string, string>();
  for (const template of templates) {
    let pattern: string | undefined;
    for (const item of template['svrl:schematron-output']?.[0]?.$$ ?? []) {
      if (item['#name'] === 'svrl:active-pattern') {
        pattern = item.$?.id ?? item['xsl:attribute']?.find((a: any) => a.$.name === 'id')?._;
      } else if (pattern && item['#name'] === 'xsl:apply-templates') {
        modes.set(item.$.mode, pattern);
        pattern = undefined;
      }
    }
  }
  const checks: string[] = [];
  for (const template of templates) {
    const pattern = modes.get(template.$?.mode);
    if (!pattern) continue;
    const visit = (node: any, guard?: string) => {
      const name = node['#name'];
      if (name === 'xsl:choose') {
        const branches = node['xsl:when'];
        guard = branches?.length === 1 ? branches[0].$.test : undefined;
      }
      if (name === 'xsl:if') guard = node.$.test;
      if (name === 'svrl:failed-assert' || name === 'svrl:successful-report') {
        const kind = name === 'svrl:failed-assert' ? 'Assert' : 'Report';
        const key = checkKey(pattern, template.$.match, node.$.test, kind);
        if (!guard || checkKey(pattern, template.$.match, guard, kind) !== key) {
          throw new Error('SVRL test differs from executable condition in ' + relativePath + ': ' + key);
        }
        checks.push(key);
      }
      for (const child of node.$$ ?? []) visit(child, guard);
    };
    visit(template);
  }
  return { file: relativePath, sha256: digest(bytes), patterns: [...modes.values()], checks };
}

// Attribute whitespace differs between the compiled stylesheet and the
// source. Do not collapse spaces inside XPath string literals.
export function checkKey(pattern: string, context: string, test: string, kind: string) {
  const normalize = (s: string) => s.trim().replace(/'[^']*'|"[^"]*"|\s+/g, part => /^\s/.test(part) ? ' ' : part);
  return JSON.stringify([pattern, normalize(context), normalize(test), kind]);
}

// SVRL context and test are both XSLT literal result attributes. The staged
// compiler leaves regex quantifiers there as attribute value templates.
export function eventIndex(constraints: Constraint[]) {
  const rendered = (s: string) => s.replace(/\{(\d+)(?:,(\d+))?\}/g, (_, a, b) => b ? a + ' ' + b : a);
  const index = new Map<string, Constraint>();
  for (const row of constraints) {
    for (const text of [(s: string) => s, rendered]) {
      const key = checkKey(row.pattern, text(row.context), text(row.test), row.kind);
      if (index.has(key) && index.get(key) !== row) throw new Error('Ambiguous SVRL event: ' + key);
      index.set(key, row);
    }
  }
  return index;
}
