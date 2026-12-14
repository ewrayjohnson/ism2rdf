# Usage Guide

For output semantics, see [README](README.md). Existing consumers should read
[Migration from URN output](MIGRATION.md) before replacing generated artifacts.

## Setup and local sources

The package declares Node.js 18 or newer. Install Node.js dependencies and check
the TypeScript build from the repository root:

```sh
npm install
npm run build
```

The [public IC-EDH Convenience package](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-EDH/IC-EDH-Public-Convenience-2022-DEC-Public.zip)
supplies the staged inputs. The [source manifest](.ciartifacts/source-manifest.json)
records the archive SHA-256 and the digest of each selected file. The 47 XML
vocabularies and their 23 supporting XSDs under `CVE/` are reference inputs for
comparison. The transformer reads vocabulary definitions from the domain XSDs.

The active loader reads these local paths:

| Path | Purpose |
| --- | --- |
| `.ciartifacts/Schema/` | XSD source tree, including relative imports/includes |
| `.ciartifacts/Schematron/` | Schematron source tree and included rules |
| `.ciartifacts/config/defaultPrefixes.json` | Initial RDF prefix mappings |
| `.ciartifacts/config/cco-marking-bridge.jsonld` | Required JSON-LD bridge copied into output |

This checkout includes tracked source files. If `Schema/` is absent, the loader
accepts the legacy `.ciartifacts/schemas/` directory. Both the schema tree and
Schematron tree must exist. An empty schema tree fails generation.

For classified, disconnected, or updated source sets, replace the local source
trees while retaining their relative paths. No code change or source-selection
flag is needed. Review Git status before committing: replacing tracked files
creates changes eligible for commit. Dependency installation may require a
network connection or a locally provisioned npm cache; transformation reads
staged files without downloading source packages.

## Run

The npm start command builds JavaScript into `dist/`, then runs the transformer
to write RDF artifacts into `out/`:

```sh
npm start
```

To run the TypeScript source directly, use the ESM loader commands below.
Build first because `TS_NODE_TRANSPILE_ONLY` skips runtime type checking.

PowerShell:

```powershell
npm run build
$env:TS_NODE_TRANSPILE_ONLY = 'true'
node --loader ts-node/esm index.ts
Remove-Item Env:TS_NODE_TRANSPILE_ONLY
```

POSIX shell:

```sh
npm run build
TS_NODE_TRANSPILE_ONLY=true node --loader ts-node/esm index.ts
```

Alternatively, build and run the compiled entry point:

```sh
npm run build
node dist/index.js
```

The VS Code launch configuration also builds and runs `dist/index.js`.
JavaScript left in `out/` by older builds is stale; `out/` now holds generated
RDF artifacts, while `dist/` holds compiler output.

## Configuration

### Tetragraph membership XML

The source is a replaceable XML file, selected by `file` in
`.ciartifacts/config/membership-map.json`. The default is
`.ciartifacts/Taxonomy/ISMCAT/TetragraphTaxonomy.xml`. Paths are resolved relative to
`.ciartifacts/` and may also be absolute local paths. JSON membership maps are
not accepted as sources.

The primary ISMCAT 202211 taxonomy records 61 groups with 737 country
occurrences and two organization references. Of the 61 groups, 33 have a
suppression marker and three supply a description instead of member tokens.
Use only the primary view for membership RDF. The published ISM validator
separately reads `TetragraphTaxonomyDenormalized.xml`. Combining the views would mix
organization references with their expanded membership.
Replace the complete file with an approved XML instance; the importer never fills
missing metadata or infers status from absent members.

The input must validate against `.ciartifacts/Schema/ISMCAT/Tetragraph.xsd`
(or the corresponding legacy schema-root path) and its local imports. This checks
the `Tetragraphs` root, security/IRM headers, required metadata, element order,
membership choices, country/organization codes and data types. XML namespace
URIs are used, so prefix spellings can differ. Validation does not run Schematron
or make authorization decisions. DTDs are rejected and network retrieval is disabled.

Full XSD validation runs inside Node.js using the npm dependency `xmllint-wasm`.
It loads the staged XSD imports/includes into an in-memory filesystem; it requires
no system XML validator, native compilation, or separate interpreter. `npm install`
supplies the validator, and `xml2js` reads the instance after validation succeeds.

The implementation and tests must remain Node.js-only. This project does not use
and must not introduce Python scripts, Python subprocesses, pip requirements, or
Python-based test helpers. All validation and tests run through Node.js/npm.

`.ciartifacts/config/membership-map.json` selects `file`, `schemaNamespace`, the
instance `graph` identifier and `includeIn` convenience namespaces. The default
includes IC-EDH. The RDF mirrors the XML: each complex element has its schema
element type, child elements use their schema names as predicates, and supplied
attributes retain their names and values except for the default compaction below. Unqualified attributes use the owning
element's namespace. Simple child values are literals; text on an element with
attributes uses `rdf:value`. Empty elements such as `MembershipSupressed` retain
a typed node. Namespace declarations become serialization context, not data.

Country and organization tokens remain literals, without CVE lookup, identifiers,
or replicated membership on CVEs. Description, suppression, `decomposable` and
`deprecated` retain their distinct source meanings. Suppression is not deprecation.
Duplicate tetragraph records fail. RDF set semantics collapse identical statements;
XML sibling order, comments and formatting are not represented.
The importer makes no authorization or marking-rollup decisions.

**Membership is independent of CVEs.** Encode the supplied taxonomy once per
package, not once per CVE. Multiple CVEs may use the same taxonomy through a
consumer's expansion configuration. Do not add CVE references, resolve tokens
against CVE coverage, or filter source records based on a CVE. Preserve
description-only records as supplied. An absent member list does not establish
that a group has no members.

Generation writes `standalone/Membership/memberships` in JSON-LD, Turtle,
N-Triples, TriG, and TDF. Convenience packages whose dependency closure contains
the taxonomy schema, and those explicitly named in `includeIn`, contain that same
instance plus its defining schema and dependencies. This packaging does not add
imports to source XSDs or change standalone schema graphs.
XML instance elements use anonymous RDF blank nodes. JSON-LD embeds them as
nested objects without record `@id` values; other serializers may use local
blank-node labels. Those labels are not durable identities or update keys.
Tokens such as `ACGU` occur as literal XML values, never as minted record URLs.
The configured `graph` names only the standalone artifact's graph in TriG/TDF;
it is not a namespace for instance identifiers. All formats serialize equivalent RDF.

**Compact output is the default.** Set `"compact": false` in
`.ciartifacts/config/membership-map.json` for full metadata output; omitting the
setting is equivalent to `true`. After validating XML, the converter omits
`ism:classification = "U"` and `ism:ownerProducer = "USA"` together only when
these are the sole ISM properties on that same RDF object. Any additional ISM
property, different value, or incomplete pair prevents omission. Namespace URIs,
not prefix spellings, identify ISM properties. Children are evaluated separately.
After this omission, a text element with only its matching element type and
`rdf:value` becomes a direct literal on its parent; for example,
`"tetra:TetraToken": "IPMC"`. Any remaining metadata keeps the nested object.
Empty marker elements stay nodes. Empty schema-defined text elements become empty-string literals in compact
mode, for example `"tetra:Description": ""`. Schema types distinguish text from
markers such as `MembershipSupressed`; empty text does not imply suppression.
This simplifies the RDF in all formats. `compact: false` retains the original
attributed text nodes and markings. No other source values are removed. This applies to the
taxonomy instance in every format and package, not to schema definitions.

This is an intentional exception to retaining every supplied XML property.
Within the compact-taxonomy import contract, an omitted qualifying pair denotes
the explicit U/USA defaults; it must not trigger parent-marking inheritance.
Consumers must know the import's compact/full mode and source schema; absence on
unmarked structural nodes does not assert defaults, and arbitrary RDF resources
must not acquire these defaults. Use full mode when explicit source markings are
required or a consumer cannot apply this scoped contract.

All other supplied XML header metadata, dates, descriptions and flags are retained.
Attributes declared directly as `xs:date` in the staged schemas use RDF `xsd:date`;
JSON-LD context coercion permits plain date strings. Other values retain their
lexical strings, including union-typed date fields such as `tax:Created`; the
included schema describes their allowed types. No missing dates or flags are
invented. The TDF timestamp describes generation, not membership verification.

Replace the selected XML and rerun generation to change membership. Remove the optional
configuration file to generate schema-only outputs; previously generated
supplementary files are not automatically deleted. Consumers must select the
current run's manifest rather than assume every leftover output file is active.
No runtime database import or deployment is performed by this change.

With the taxonomy configured, run its checks after building and generating:

```sh
node --test test/membership-map.test.mjs test/membership-output.test.mjs
```

The output check uses the manifests to verify every
schema artifact in both modes, plus the standalone supplement. It checks every
supplied XML element and attribute against RDF, compares instance triples in
JSON-LD, Turtle, N-Triples and TriG, verifies decoded TDF and JSON-LD date coercion, and
checks inclusion alongside the defining schema and absence of CVE references.

This artifact represents membership data, not a complete runtime publication
protocol. rdf9 must supply ownership, expected-revision checks and explicit
snapshot/delta semantics before using it for updates. Omitting a record must not
be interpreted as deletion or deprecation without that contract. Earlier output
attached `rdfs:member` to CVEs; existing consumers need an explicit provenance-aware
migration to remove those old assertions. Regeneration alone does not remove
previously imported data from a database.

Handoff order: generate and review ism2rdf output, obtain the user's approval,
then the user copies the approved artifacts to rdf9. Only then implement rdf9's
consumer changes. rdf9 must reconcile anonymous source records within their
import scope using source content (for example, the literal token), not blank-node
labels or invented public identifiers in the interchange output.

The bundled-data regression checks each staged file against the source
manifest and verifies the membership alternatives in the published taxonomy.

```sh
node --test test/tetragraph-source.test.mjs
```

If intentionally replacing the bundled dataset, update this fixture-specific
expectation; XML validation and output checks continue to use the replacement.

### Concept labels

The optional `.ciartifacts/config/concept-labels.json` supplies reviewed naming
decisions. Its `propertyLabelVocabularies` array contains `{ "namespace": "…",
"language": "en" }` entries. Only these vocabularies reuse the existing
`DATATYPE_PROPERTY_LABEL_OVERRIDES` by exact notation; generated camel-case labels
are not used as concept names. The bundled entry covers the ISM attribute-name
vocabulary, so `cuiControlledByOffice` receives “CUI Controlled By Office”.

`reviewed` entries have this shape:

```json
{
  "namespace": "urn:example:catalog",
  "notation": "ABC",
  "labels": [{ "value": "Approved Name", "language": "en" }],
  "source": "Reference to the authoritative source or approval"
}
```

An empty language string denotes untagged text. Match namespace and notation
exactly; a name from one vocabulary never applies merely because another uses
the same notation. An absent configuration enables source/documentation handling
without curated overrides. No source download or CVE XML ingestion is introduced.
See [the resolution rules](README.md#concept-names-and-definitions).

After generation, review `out/concept-label-report.json`. OPSEC's paragraph, for
example, becomes a complete `skos:definition` with no inferred preferred name.
The console reports the number of facets with missing names. Run the additional
regressions after building and regenerating all outputs:

```sh
node --test test/concept-labels.test.mjs test/concept-output.test.mjs
```

The output regression includes a fingerprint of all non-text RDF statements from
the staged schema set before this change, covering identities, membership,
notation and enumeration lists in both modes, including IC-EDH. Intentional source
changes require reviewing and updating that baseline. Multilingual fixtures run
the complete generator in an isolated directory within `out/`.

### URI configuration

`ISM2RDF_URN_AUTHORITY` is read from the process environment before generation.
It defaults to `urn:us:gov:ic` and supplies the generator's document-URI authority.
Set it only when the source URNs use the corresponding authority.

`ISM2RDF_HTTPS_BASE` independently sets the output namespace root, defaulting to
`https://ns.dni.ic.gov/`. This is a proposed proof-of-concept namespace, not an
assigned or verified endpoint. The base must be an absolute HTTPS URL without
credentials, a query, or a fragment. A missing trailing slash is added. A path
base is supported, for example `https://example.org/ns/`.

Choose the canonical base before publishing: changing it changes RDF identities.
Rehosting vocabulary files in an enclave need not change their canonical base.

```powershell
$env:ISM2RDF_URN_AUTHORITY = 'urn:example:org'
$env:ISM2RDF_HTTPS_BASE = 'https://example.org/ns/'
```

The `ISM2RDF_URN_AUTHORITY` value must contain `urn:` followed by colon-separated hostname labels.
See [URI normalization](README.md#rdf-uri-normalization) for the mapping and
collision rules. Existing HTTP/HTTPS identifiers are not rewritten.

The loader does **not** read `.env` files or use these former options:

- `--source`, `--source-type`, `--source-version`, `--force-refresh`
- `ISM2RDF_SOURCE`, `ISM2RDF_SOURCE_TYPE`, `ISM2RDF_SOURCE_VERSION`, `ISM2RDF_FORCE_REFRESH`

Those arguments/settings do not select or refresh sources. There is no active
download, ZIP extraction, conditional HTTP refresh, or source-manifest cache.
Always stage the actual files before running.

### Resource namespace bindings

The optional `.ciartifacts/config/resource-namespaces.json` maps prefix names
to source namespaces. A trailing `:` defines a fixed boundary for URN resource
names; a trailing `#` supplies a schema term alias. Bindings must belong to the
configured URN authority; replace this configuration when changing authorities.
Vocabulary-specific choices live in configuration, not in the mapping algorithm.

For example, `"acesntk": "urn:us:gov:ic:aces:ntk:"` maps policy resources into
`https://ns.dni.ic.gov/aces/ntk#`. The complete suffix is encoded with
`encodeURIComponent`, so `propin:1` becomes `acesntk:propin%3A1`. Nested policy
names do not create further namespace boundaries. The bundled configuration
also covers NTK profiles and supplies aliases for otherwise unbound vocabulary
references. Bindings appear in artifact contexts when their terms are used.
Other emitted HTTPS term namespaces receive source aliases where available,
or deterministic `ns_` aliases derived from their paths. Collisions fail generation.

Generated fragment names encode raw colons as `%3A`; existing encoded fragments
are preserved. Literals never pass through identifier normalization. See
[the rdf9 handoff](MIGRATION.md#rdf9-consumer-handoff) for expansion, migration,
and removal of downstream compatibility workarounds.

## Outputs and checks

The optional `.ciartifacts/config/convenience-dependencies.json` maps a package's
source target namespace to additional staged vocabulary namespaces. Each listed
vocabulary and its transitive XSD imports is included in that package's convenience
output only. All configured namespaces must be staged; invalid references fail
generation. The bundled configuration adds NTK access-policy and profile-description
vocabularies to IC-EDH for enforcement consumers. It does not add source imports,
modify standalone graphs, or assert that all Schematron enforcement is implemented.

The temporary rdf9 handoff materials belong under `out/` and are not part of
the committed transformer. See the [rdf9 handoff](MIGRATION.md#rdf9-consumer-handoff)
for artifact selection and operand rules.

The [README output layout](README.md#what-it-produces) describes all five formats.
Each schema ontology has its own standalone and convenience output. Examples:

```text
out/jsonld/convenience/Schema/ISM/IC-ISM.jsonld
out/jsonld/convenience/Schema/IC-EDH/IC-EDH.jsonld
out/jsonld/standalone/Schema/ISM/CVEGenerated/CVEnumISMSAR.jsonld
```

TriG and its `.tdf` wrapper are stored together under `out/trig/{mode}/`.
Each mode has a `manifest.json` with relative artifact paths, graph identifiers,
timestamps and payload hashes. Schema paths mirror the original XSD folders and
filenames. Shared-namespace schemas have alternate output locations for the same
graph: load one artifact per graph identifier. The staged set has 61 schema
artifact locations and 60 distinct schema graphs per mode. The wrapper is the generator's JSON envelope
containing a base64 TriG payload and SHA-256 hash; it does not implement
encryption or an authorization engine.

The bridge remains a `.jsonld` file even when copied under `ttl`, `nt`, or `trig`
directories. Its context is normalized, while its source file is unchanged.

A successful run prints assembled ontology and processed source counts. The staged
source set produces 60 schema ontologies from 61 domain XSD files. Nine rule
families reach 501 of 619 Schematron documents. The remaining 118 reside in
deleted directories and appear under `detached` in the coverage inventory.
See [ontology assembly](README.md#ontology-assembly-and-dependencies) for grouping,
metadata, import boundaries, and graph naming.

Archive old output before publishing a regenerated set, or deploy only artifacts
listed in the new manifests plus the copied bridge. Generation does not delete
obsolete per-file outputs from earlier runs.

Build, regenerate artifacts, and run all regression checks:

```sh
npm test
npm run lint
```

The mapping tests use arbitrary namespaces. The output tests use the staged IC
source set and check the agreed ISM identifiers, namespace assembly, source imports,
ISM independence, and cross-format URI handling.
Different source sets may require different integration-test fixtures.

## Schematron validation

Build and generate once from the staged release, then select a validator by
its exact `families[].validators[].file` in `out/schematron-coverage.json`.

```sh
npm start
npm run --silent validate:schematron -- IC-EDH/IC-EDH_XML.xsl test/fixtures/IC-EDH/internal_edh.xml
npm run --silent validate:schematron -- ISM/ISM_XML.xsl test/fixtures/schematron-cases.xml
```

The first example passes. The second intentionally returns errors. Each
invocation runs one published stylesheet using local sources. Select all
families and phases required by the exchange profile. Running EDH alone
does not run ISM or validate the XML against XSD. Use a trusted release,
manifest and generated inventory together. The CLI checks staged file hashes
and records the validator and input hashes in the JSON-LD output.

| Exit | Meaning |
| --- | --- |
| 0 | No error from the selected validator. Inspect warnings and whether rules fired. |
| 1 | One or more errors. The report includes locations, messages and constraint IRIs. |
| 2 | Evaluation failed, for example due to a hash mismatch or unmapped event. No conformance result is available. |

Load the selected family's convenience graph as SHACL shapes and the JSON-LD
report as data. Activation shapes require the selected patterns. Result
shapes identify failed constraints. Repeated failures at different XML
locations remain separate events in `result` but share a constraint IRI.
SHACL engines may count warnings against `sh:conforms`. Compare severities
when applying the CLI exit policy. Evidence is meaningful only with a trusted
run. A fabricated graph or a graph without a validation run can pass shapes
without establishing XML conformance.

### Validate RDF without a source XML document

Build a trusted validation bundle from the generated rule graphs. The commands below use the public internal EDH example. Use Node's file redirection in a UTF-8 shell. A consumer who already has a conforming N-Triples projection can skip `project:rdf`.

```sh
npm start
npm run compile:rdf
npm run --silent project:rdf -- test/fixtures/IC-EDH/internal_edh.xml > internal.nt
npm run --silent validate:rdf -- IC-EDH/IC-EDH_XML.xsl internal.nt > report.nt
```

The first argument is a profile identifier from the coverage inventory. For example, `ISM/ISM_XML-TYPECHECK-phase.xsl` selects the ISM type checks. The RDF command never opens that stylesheet. It emits a SHACL validation report in N-Triples on standard output and the number of distinct assertions evaluated on standard error. Exit 0 allows warnings, 1 indicates a violation and 2 indicates an evaluation error or no applicable assertions. A warning may still set `sh:conforms` to false.

**Processor requirement.** The 20 portable shapes use SHACL Core. To evaluate the full set, use the supplied `ismsch:XPathConstraintComponent` with `rdf-validate-shacl` and SaxonJS. A Core-only processor can silently skip a custom component. The two counts overlap. In the inventory, `summary.shacl`, `status` and `reason` describe Core translation. `summary.shaclExtension` counts the separate `ismsch:extensionShape` bindings.

The [compiler](scripts/compile-rdf.mjs) reads the trusted convenience graphs, including their preserved schema functions, resolved rules, variable bindings and XPath tests. It compiles a separate program for each family. It projects each referenced CVE, taxonomy or schema into its own RDF graph. The runtime needs the entire `out/rdf-validation/` bundle, the runtime scripts and installed dependencies. Keep those files together and regenerate after source or mapping changes. Treat the compiled bundle as executable code. Never compile submitted instance graphs as shapes.

#### Ordered instance profile

Supply one default graph per document. Use the [projection implementation](scripts/rdf-document.mjs) with the staged namespace mapping. A typical ontology, a flattened set of markings or a JSON-LD validation report is insufficient.

- Use one named `ismsch:Document` resource and one `ismsch:child` root. Use a distinct IRI for each element or text occurrence. The vocabulary is `https://ns.dni.ic.gov/ism2rdf/schematron#`.
- An element has one `rdf:type` naming the element. Each attribute is a predicate with one lexical string. For example, `urn:us:gov:ic:ism` maps to `https://ns.dni.ic.gov/ism#`. Other namespaces use `urn:edhxml2rdf:name:`, the URI encoded with `encodeURIComponent`, a fragment delimiter and the local name.
- Preserve character data, including whitespace, as child nodes with `ismsch:text`. Give every child an `ismsch:position` string numbered from 1, without gaps, among all children of its parent. Preserve repeated tokens inside the original attribute string.
- The runtime constructs an in-memory XPath tree from the triples. It rejects ambiguous attributes, shared children, disconnected subjects and broken ordering. It does not reconstruct the original XML bytes. Comments, processing instructions and prefix spellings are outside this profile. Retain the XML for the authoritative exchange process.


### Conformance evidence

`npm test` rebuilds the outputs and runs these checks against the pinned release.

| Scope | Evidence |
| --- | --- |
| 501 reachable documents | Compare XML text and hashes to staged files. Compare SHACL triples across JSON-LD, Turtle, N-Triples and TriG. |
| 474 concrete assertions | Match executable conditions and diagnostic templates to RDF. Render all diagnostic attributes and verify unique identity and severity. Test each SHACL evidence shape in isolation with clean and failed runs, then check the full set together. |
| 18 stylesheets | Run nine default validators and nine ISM phases. Compare phase membership and actual diagnostics with the corresponding default results. |
| 20 portable SHACL Core checks | Compare paired XML and RDF examples by assertion, focus and severity. |
| 474 extension checks | Compare actual XML failures to independently computed RDF findings. Check application counts, identities, severities, locations and repeated occurrences. |
| Two public EDH examples | Verify input hashes, 19 fired rules per document and no EDH diagnostics. |

The [differential suite](test/schematron-differential.test.mjs) writes `out/schematron-conformance.json`. Each row identifies the failing profile and fixture and either a passing occurrence or an example that avoids a forbidden context. The test reverses the order of the serialized triples before evaluation. A separate test runs the installed scripts in an isolated directory without XML sources or publisher validators.

Of 474 assertions, 468 also passed on a matching occurrence. Six prohibit the triggering context. IC-EDH-ID-00004 and ISM-ID-00449 assert `false()` for prohibited roots. ISM-ID-00450 and ISM-ID-00452 forbid the version attribute selected by their context. ISM-ID-00066 and ISM-ID-00528 require a banner token when the selector has already established its absence. For these six, the suite checks a corresponding input where the prohibited context is absent.

The [instance probes](test/fixtures/schematron-probes.mjs) deliberately combine incompatible values. [Companion probes](test/fixtures/reference-cases.mjs) supply isolated XML dependency variants and their RDF equivalents to exercise version, deprecation and taxonomy checks. The official source files remain unchanged. An invalid resource boolean exercises the published TYPECHECK phase because the default validator can raise a cast error first. Results measure the tested release and cases. They do not prove equivalence for all documents, phases, processors or source versions.

## Troubleshooting

| Symptom | Current behavior / action |
| --- | --- |
| Missing staged-folder error | Supply both source trees at the paths above. |
| Missing prefix configuration or bridge | Restore the required files under `.ciartifacts/config/`. |
| Unknown `.ts` extension | Use the ESM loader command above. |
| Namespace or URI collision | Read the two conflicting identifiers in the error. Correct the source/configuration; the generator does not append numeric suffixes. |
| URN outside configured authority | Check the source URN and `ISM2RDF_URN_AUTHORITY`; unrelated URN authorities are not silently remapped. |
| Old files remain in `out/` | Generation overwrites current artifacts but does not clean obsolete files. Archive or remove old output before a clean generation. |
| Missing concept names | Inspect `out/concept-label-report.json`; concepts remain emitted and consumers can fall back to notation. |
