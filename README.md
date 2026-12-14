# ism2rdf Transformer

![Made with RDF.js](https://img.shields.io/badge/RDF.js-powered-blue)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

ism2rdf transforms IC XML Schema Definition (XSD) and Schematron source files published by the [U.S. Intelligence Community CIO (IC CIO)](https://www.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications) into RDF/OWL/SKOS representations, plus XSD-derived SHACL constraints, for use in Linked Data, semantic reasoning, and ontology-driven validation systems.

All 474 concrete Schematron assertions in the staged public EDH release run on ordered RDF through the supplied SHACL extension. The RDF runtime evaluates the instance without the original XML document, publisher stylesheet or a previous validation report. [Run RDF validation](USAGE.md#validate-rdf-without-a-source-xml-document).

## Production readiness

**Engineering use only.** The [14 December 2026 report](PRODUCTION-READINESS.md) recommends holding authoritative publication and enclave deployment. Retain approved XML procedures for operational exchanges. The assessment covered uncommitted changes based on `f8421ec` and the December 2022 public IC-EDH Convenience distribution. Package version 1.0.0 alone does not identify that build.

> **Check whether the required rules actually ran.** With `<doc/>` and the AUTHCAT profile, the XML command returned exit 0 and `no-errors` with `firedRules: 0`. The RDF command returned exit 2 for the projected input. Treat an unexpected zero-rule result as incomplete. Record any approved exclusion for the profile.

| Assessment result | Release implication |
| --- | --- |
| Build, lint and all 86 Node test entries passed. The XML and RDF paths share SaxonJS. | Repeat the rule comparisons with an independent processor before claiming portability. |
| All 1,125 TriG files matched after canonicalization. Of these, 114 differed in text. | Compare canonical datasets for graph equivalence and signed checksums for delivery integrity. |
| All nine compiled programs differed across builds. The source and consumer installs selected different core-js versions. | Pin deployment dependencies and verify the exact 69-file validation bundle. |
| Both installs used a populated npm cache. | Verify installation from an empty cache with external access disabled before disconnected deployment. |

The [approval conditions](PRODUCTION-READINESS.md#conditions-for-production-approval) cover validation outcomes, release identity, independent verification, recovery and support ownership. See the [report PDF](output/pdf/PRODUCTION-READINESS.pdf) and [whitepaper assessment](Security-Marking-Ontology-Maintenance.md#production-readiness-assessment).

## Implementation notes

Implementation and tests are Node.js-only. Do not introduce Python code or Python
runtime/test dependencies. Membership XSD validation uses an npm-packaged
WebAssembly validator inside Node.js, without external executables.

**Existing users:** resource identifiers now use normalized HTTPS namespaces. Read [MIGRATION.md](MIGRATION.md) before replacing existing output. Compact property names remain familiar, but their expanded RDF identities change.

---

## What It Produces

The primary output is **schema-derived**: the transformer emits the supported type, attribute, enumeration, and pattern mappings. Standalone output retains import references; convenience output merges imported graphs. Namespace normalization does not extend the underlying XSD conversion coverage.

### From each XSD schema

- **OWL declarations** — ontology documents, named element/type/group classes, and global attributes with builtin or generated datatype ranges. Local attribute uses receive cardinality restrictions; not every local declaration or anonymous type is emitted as a standalone resource.
- **Custom datatypes** — `rdfs:Datatype` declarations with `owl:oneOf` enumerations linked to the authoritative `skos:ConceptScheme` via `dc:source`.
- **SKOS concept schemes** — XSD enumerations become `skos:ConceptScheme` resources whose `skos:Concept` members carry `skos:notation`, optional concise `skos:prefLabel` values, and explanatory `skos:definition` values. See [concept names and definitions](#concept-names-and-definitions).
- **SHACL pattern constraints** — regex facets on simple types become `sh:pattern` properties on the matching shape, derived directly from the XSD without hand authoring.
- **Schema header metadata** — ISM self-marking attributes on `xs:schema` are mapped to standard predicates on the emitted `owl:Ontology` (see [Schema Root Metadata Mapping](#schema-root-metadata-mapping) below).

The full pattern that ties these pieces together — datatype property → custom datatype → concept scheme — is documented in [CVE Pattern](#cve-pattern).

### Supplementary membership data

Membership data can be staged as a replaceable XML instance validated against
`Schema/ISMCAT/Tetragraph.xsd`. Its RDF mirrors the XML elements, attributes,
metadata and nesting; country and organization tokens remain literal values.
Instance elements are blank nodes, nested in JSON-LD without minted record URLs.
Compact output defaults to omitting the exact U/USA pair when it is an object's
only ISM metadata; set `compact: false` to preserve it. This is a scoped taxonomy
output convention, not a global marking default.
Compact mode also represents text elements left without metadata as direct
literals, such as `"tetra:TetraToken": "IPMC"`.
The instance is exported separately and included alongside its schema in
configured convenience outputs, including IC-EDH. Multiple CVEs can use the same
independent taxonomy; membership records are not copied per CVE or filtered by
CVE coverage. CVEs contain no membership facts. See
[Tetragraph membership XML](USAGE.md#tetragraph-membership-xml)
for input, output, and semantic boundaries.

### Schematron rule graphs and validation

Schematron processing runs alongside XSD processing and captures the IC's published rule set in RDF form for use by validators and reviewers.

- Source-faithful RDF for Schematron schemas, namespaces, includes, phases, patterns, rules, asserts, and reports.
- Resolved abstract-pattern rules (`ismsch:ResolvedRule`) with parameter substitution.
- SHACL Core shapes for selected attribute and child-count checks, full instance validation through the XPath constraint component, and separate evidence shapes for reported XML failures.
- A coverage inventory in `out/schematron-coverage.json` linking constraints, validator digests, active patterns and retired files.
- Preservation markers (`ismsch:translationStatus`, `ismsch:translationReason`) on constraints that cannot be auto-translated.
- Schema-term alignment links (`ismsch:alignsToSchemaTerm`) connecting rule expressions back to the schema attributes they reference.

#### What the conformance tests verify

The staged public EDH release has nine Schematron entry points. They reach 501 of 619 documents. The inventory accounts separately for 118 files in deleted directories. Resolving pattern parameters and inherited rules yields **474 concrete assertions**, including 440 in ISM.

| Layer | Verified behavior |
| --- | --- |
| Published XML validators | All 474 assertions match executable conditions and diagnostic templates. The suite runs nine default stylesheets and nine ISM phase variants. |
| SHACL on JSON-LD reports | Each of 474 evidence shapes accepts a clean run and detects its own injected failure. Tests also compare the full set of failures and severities. |
| SHACL Core on RDF | 20 portable constraints, including eight in ISM, agree with the paired XML examples. |
| SHACL extension on RDF | All 474 assertions, including those 20, produced matching failures on XML and RDF. The suite compares application counts and each finding’s ID, location and severity. |
| Positive cases | 468 assertions passed on a matching occurrence. Six prohibit their triggering context. Tests verify that removing the condition clears the finding. |

**Choose the processor carefully.** A Core-only validator can skip the extension. For full coverage, use the supplied `ismsch:XPathConstraintComponent` and an ordered RDF instance that preserves lexical values and sibling order. The component runs compiled XPath against an in-memory tree built from triples. Its reference data comes from RDF projections of the release dependencies. It cannot recover information lost in a flattened graph.

Run `npm test` to rebuild, compile and execute the suites. Inspect `out/schematron-conformance.json` for a failure and positive case per assertion. The [test procedure](USAGE.md#conformance-evidence) identifies synthetic companion releases, phase selection and the six prohibited contexts. These results cover the tested release and fixtures.

To compare the two validation paths on a public EDH example after the build, run

```sh
npm run --silent project:rdf -- test/fixtures/IC-EDH/internal_edh.xml > internal.nt
npm run --silent validate:rdf -- IC-EDH/IC-EDH_XML.xsl internal.nt > report.nt
npm run --silent validate:schematron -- IC-EDH/IC-EDH_XML.xsl test/fixtures/IC-EDH/internal_edh.xml
```

Each command selects only the indicated family. Run the other validators required by your exchange profile. See the [whitepaper](Security-Marking-Ontology-Maintenance.md#what-the-conformance-tests-establish) for the implications for release acceptance.

### Processing Pipeline

XSD processing is the main pipeline; Schematron processing runs as a deferred pass against the schema-derived graph so its outputs can reference the same IRIs.

1. Load staged XSDs from `.ciartifacts/Schema` and walk imports/includes.
2. Emit OWL, SKOS, custom datatypes, SHACL `sh:pattern` shapes, and ontology header metadata for every schema.
3. Discover each staged Schematron schema root and recursively resolve its includes. XSD processing instructions alone omit rule families.
4. Emit source-faithful Schematron RDF, then run the deferred enhancement passes:
   - abstract-pattern instantiation (`ismsch:ResolvedRule`),
   - portable SHACL Core translation and extension bindings for the full rule set,
   - constraint preservation metadata,
   - rule-to-schema alignment extraction.
5. Assemble XSDs by target namespace, then write each ontology standalone and with its transitive imports. Normalize resource URIs in all serializer targets (`jsonld`, `ttl`, `nt`, `trig` + `tdf`). Literal values are unchanged.

The emitted Schematron vocabulary covers document and structural terms such as `ismsch:SchematronDocument`, `ismsch:Schema`, `ismsch:NamespaceDeclaration`, `ismsch:Pattern`, `ismsch:AbstractPattern`, `ismsch:Rule`, `ismsch:AbstractRule`, `ismsch:ResolvedRule`, `ismsch:Assert`, `ismsch:Report`, `ismsch:Include`, `ismsch:ExecutionPhase`, `ismsch:Variable`, `ismsch:Parameter`, and `ismsch:Paragraph`.

### Schema Root Metadata Mapping

The transformer maps ISM self-marking attributes on `xs:schema` to ontology metadata using standard predicates:

- `ism:createDate` -> `dc:date`
- `ism:DESVersion` -> `owl:versionInfo` (prefixed literal `DESVersion:...`)
- `ism:ISMCATCESVersion` -> `owl:versionInfo` (prefixed literal `ISMCATCESVersion:...`)
- `ism:classification` -> `dc:rights`
- `ism:ownerProducer` -> `dc:publisher`
- `ism:compliesWith` -> `dcterms:conformsTo`

The current implementation emits the `ism:compliesWith` value as a literal on
`dcterms:conformsTo`. Source-URI strings in literals are not changed by URI
normalization. Header metadata mapping does not enforce access decisions.

Generated documents are written as compact **JSON-LD**, **Turtle**, **N-Triples**,
**TriG**, and a **TDF** JSON wrapper containing the base64 TriG payload, SHA-256
hash, graph identifier and metadata. This wrapper does not provide encryption.

Output is written directly under `out/`:

```
out/
├── jsonld/
│   ├── standalone/        # Per-ontology schema graphs; per-document Schematron
│   │   ├── Schema/
│   │   └── Schematron/
│   └── convenience/       # All imports/includes merged inline
│       ├── Schema/
│       └── Schematron/
├── ttl/
│   ├── standalone/
│   │   ├── Schema/
│   │   └── Schematron/
│   └── convenience/
│       ├── Schema/
│       └── Schematron/
├── nt/
│   ├── standalone/
│   │   ├── Schema/
│   │   └── Schematron/
│   └── convenience/
│       ├── Schema/
│       └── Schematron/
└── trig/                  # TriG + TDF pairs
    ├── standalone/
    │   ├── Schema/
    │   ├── Schematron/
    │   └── manifest.json  # Combined TriG+TDF manifest for standalone mode
    └── convenience/
        ├── Schema/
        ├── Schematron/
        └── manifest.json  # Combined TriG+TDF manifest for convenience mode
```

Each `manifest.json` records a single entry per artifact pair with `trigPath`, `tdfPath`, `payloadSha256`, `graphName`, `category`, `mode`, and `createdAt`.

The configured CCO bridge is copied as a `.jsonld` file under each format/mode's
`Schema/` directory, with a normalized context. It is not converted into a
separate Turtle, N-Triples, TriG or TDF document. Generation overwrites current
artifacts but does not remove obsolete files from earlier source sets.

The bridge uses `ism:classification` as its sole ISM domain anchor for CCO
Information Content Entity. It also packages a SHACL-AF SPARQL rule that types
subjects of predicates explicitly ranging over `ntk:Access`, without prescribing
a linking property. Consumers must execute this rule separately; generation
does not run it. See [CCO bridge migration and execution](MIGRATION.md#cco-marking-bridge).

TypeScript compiler output goes to `dist/`. The entire `out/` and `dist/` trees are excluded from Git.

### RDF URI normalization

The input authority is `ISM2RDF_URN_AUTHORITY`, defaulting to `urn:us:gov:ic`.
The independent `ISM2RDF_HTTPS_BASE` defaults to `https://ns.dni.ic.gov/`, a
proposed proof-of-concept root, not an assigned endpoint. See
[USAGE](USAGE.md#configuration) for configuration.

XSD target namespaces determine ontology identity. Namespace components become
case-preserving path segments, except `cvenum:<vocabulary>:<remainder>`, which
becomes `<vocabulary>/cvenum/<remainder>`. Term namespaces append `#`; local
names and explicitly declared source aliases are preserved.

| Source namespace | Ontology identifier | Term prefix |
| --- | --- | --- |
| `urn:us:gov:ic:ism` | `https://ns.dni.ic.gov/ism` | `ism` |
| `urn:us:gov:ic:ntk` | `https://ns.dni.ic.gov/ntk` | `ntk` |
| `urn:us:gov:ic:usagency` | `https://ns.dni.ic.gov/usagency` | `usagency` |
| `urn:us:gov:ic:cvenum:ism:classification:all` | `https://ns.dni.ic.gov/ism/cvenum/classification/all` | `ismclassall` |
| `urn:us:gov:ic:cvenum:ism:sar` | `https://ns.dni.ic.gov/ism/cvenum/sar` | `ismsar` |

Thus `ism:releasableTo` identifies `https://ns.dni.ic.gov/ism#releasableTo`.
The table gives examples, not an exhaustive mapping registry; every staged XSD
target namespace is mapped by the same rules. For example,
`CVEnumNTKAccessPolicy.xsd` declares `urn:us:gov:ic:cvenum:ntk:accesspolicy`,
whose ontology identifier is `https://ns.dni.ic.gov/ntk/cvenum/accesspolicy`.
The `urn:us:gov:ic:aces:ntk:` prefix in that schema names access policies,
not an XSD target namespace. Their RDF concepts use the fixed term namespace
`https://ns.dni.ic.gov/aces/ntk#` with prefix `acesntk`. The complete remaining
policy name is URI-component encoded: `acesntk:enterprise%3Arole%3Apermissive`
contains one colon. The original URN remains a literal `skos:notation` value.
Enumeration literals, regex patterns, and Schematron expressions retain their
source text; these bindings do not create a separate `aces/ntk` ontology.
See [resource namespace configuration](USAGE.md#resource-namespace-bindings)
and the [rdf9 consumer handoff](MIGRATION.md#rdf9-consumer-handoff).

External HTTP/HTTPS vocabulary identifiers, including the existing CCO bridge
terms, are unchanged. Different source namespaces mapping to one URI, conflicting
prefix assignments, and case-insensitive output-path collisions stop generation.

### Ontology assembly and dependencies

All staged XSDs sharing a target namespace contribute to one `owl:Ontology`.
For example, the two SAR schemas contribute definitions and metadata to one SAR
ontology. Header metadata is combined; different source values are retained as
multiple assertions rather than choosing a version silently. Source paths are
recorded as `dcterms:source` literals relative to the schema root.

Assembly folders such as `CVEGenerated` do not create semantic namespaces.
Directory-derived aliases such as `ISM`, `USAgency`, and `ismcvegenerated` are
no longer generated. The corresponding explicit vocabulary aliases remain.

Imports identify ontologies using `xs:import/@namespace`. When supplied,
`schemaLocation` locates the source and must match its declared target namespace.
Imported namespaces must be staged locally. A namespace declaration alone does
not import an ontology; imports within the same target namespace do not create
self-imports.

Every schema ontology gets a standalone output with its own content and import
references, plus a convenience output with its transitive imports merged.
Explicit [packaging dependencies](USAGE.md#outputs-and-checks) additionally include
the NTK policy and profile vocabularies in IC-EDH convenience output for enforcement.
ISM can be consumed independently of EDH: EDH importing ISM never makes ISM
import EDH. Graph identifiers append `/graph/standalone` or
`/graph/convenience` to the ontology identifier.

Schema artifacts mirror source folders and filenames, changing only the extension:
`Schema/ISM/IC-ISM.xsd` produces `Schema/ISM/IC-ISM.jsonld`. Assembly folders
such as `CVEGenerated` remain physical output folders, not semantic namespaces.
Files sharing a target namespace publish identical assembled content at their
respective source-mirrored paths. The manifest records each location with the
same graph identifier; consumers should load only one location per graph.
The staged sources therefore produce 61 schema artifact locations for 60
distinct ontology graphs in each mode.
Schematron remains document-oriented. See the [migration notes](MIGRATION.md#schematron-identifiers) for changes to nested resource identifiers.
The manifests enumerate the current artifacts; obsolete files are not deleted.

JSON-LD, Turtle, N-Triples, TriG, TDF payloads and the copied bridge context use
the same namespace mapping. Literal strings and source files are not rewritten.
Existing generated local names containing colons, including `...:Shape`, remain
unchanged; this change does not assert complete RDF9 compatibility for those names.

Read [MIGRATION](MIGRATION.md) before replacing existing output, then run the
[validation commands](USAGE.md#outputs-and-checks).

---

## CVE Pattern

The Controlled Vocabulary Enumeration (CVE) pattern connects XSD enumerations
to RDF structures. [Prescriptive _CVE_Pattern.pdf](Prescriptive%20_CVE_Pattern.pdf)
is the background design reference; the current URI and launch contracts are
documented here, in [MIGRATION.md](MIGRATION.md), and in [USAGE.md](USAGE.md).

### Summary

An `owl:DatatypeProperty` references a custom `rdfs:Datatype` whose valid literal values are constrained via `owl:oneOf` to exactly match the `skos:notation` literals of `skos:Concept` members of a linked `skos:ConceptScheme`. This makes enumerated values simultaneously:

- **Formally constrained** for data validation
- **Semantically enriched** as browsable, linkable concepts
- **Traceable** — `dc:source` identifies the authoritative concept scheme

The CVE pattern facts in detail:

1. An `owl:DatatypeProperty` has `rdfs:range` pointing to a **custom datatype**.
2. The custom datatype is an `rdfs:Datatype` with `owl:equivalentClass → owl:oneOf` listing allowed literals. It uses `dc:source` to identify the authoritative `skos:ConceptScheme`.
3. The `skos:ConceptScheme` references all concepts via `skos:hasTopConcept`.
4. Each `skos:Concept` has `skos:inScheme` and a `skos:notation` matching one `owl:oneOf` literal. Names and definitions follow the rules below.

The pattern requires only `dc:source` for datatype-to-scheme linkage. An optional `rdfs:seeAlso` link has no effect on CVE conformance.

### Concept names and definitions

Every enumeration and emitted pattern concept uses the same resolver. It prefers
explicit `skos:prefLabel` elements in XSD `appinfo`, then reviewed names with source
provenance, then existing property-label overrides in explicitly configured
attribute vocabularies. Names are resolved separately for each language. The
configuration format is documented in [USAGE](USAGE.md#concept-labels).

Without an explicit name, documentation is classified conservatively. Multiple
sentences, explanatory constructions, modal verbs and reference language indicate
definitions. Text over 120 characters or 15 words requires review; otherwise a
simple phrase of at most eight words is a label candidate. Other text is ambiguous.
These are review heuristics, not a linguistic guarantee or a source of authoritative
names. A trailing period alone does not disqualify a label. Supplied label wording
is retained, and prose is never truncated or converted into an acronym expansion.

Documentation not selected as a label is preserved in `skos:definition`, including
when a curated name is available. Mixed text order and paragraph boundaries are
preserved as whitespace-normalized text. Explicit and inherited `xml:lang` values,
including empty-language resets, survive in every format.
English concept text uses property-specific JSON-LD language defaults to avoid
repeated value wrappers; notation and other literals receive no language default.
Conflicting names of equal priority in one language produce a reported gap rather than an arbitrary
preferred label. Consumers should fall back to notation when a label is absent.

`out/concept-label-report.json` records source path, namespace, type, facet,
notation, text, selected labels, reasons and missing languages for each processed
facet. Facets that the existing schema mapper does not emit can also appear in
this report. Review ambiguous cases and add sourced names through configuration.
This changes text annotations only, not concept identities, scheme membership,
XSD enumeration values or ontology dependencies.

---

## Source Inputs

This checkout contains tracked source payloads. The loader expects local source
folders to exist under `.ciartifacts/`:

- `.ciartifacts/Schema`
- `.ciartifacts/Schematron`

If `.ciartifacts/Schema` is missing, the runtime also accepts the legacy fallback `.ciartifacts/schemas`.

If required staged folders are missing, the transformer exits with an error and does not attempt network download, ZIP extraction, `.env` resolution, or CLI source selection.

### Overlaying Source Files

In environments where source content differs from the public baseline (for example classified or disconnected enclaves, or later ISM releases), stage and overlay the local authoritative files directly into:

- `.ciartifacts/Schema`
- `.ciartifacts/Schematron`

The transformer always reads whatever is currently staged in those folders. This lets you keep one codebase while supplying environment-specific source overlays without changing runtime flags.

---

## Local Source Folder Layout

Ensure the intended source files are present in these folders before running:

```
.ciartifacts/
├── source-manifest.json  # Archive and per-file SHA-256 digests
├── CVE/                  # Published XML lists and their validation schemas
├── Taxonomy/ISMCAT/      # Primary tetragraph membership XML
├── Schema/               # Domain schemas under IC-EDH/Schema/
│   ├── AUTHCAT/
│   ├── IC-SF/
│   ├── LIC/
│   ├── MN/
│   ├── ROLE/
│   ├── ISM/
│   ├── ISMCAT/
│   ├── IC-EDH/
│   ├── IC-ID/
│   ├── Taxonomy/
│   └── USAgency/
├── Schematron/       # Nine rule families under IC-EDH/Schematron/
│   ├── IC-EDH/       # EDH entry point and published validator
│   └── ISM/
│       ├── Lib/      # Abstract pattern libraries
│       └── Rules/    # Concrete rules by jurisdiction and profile
└── config/
    ├── defaultPrefixes.json
    └── cco-marking-bridge.jsonld
```

See [local source selection](USAGE.md#setup-and-local-sources) for the public release and active inputs.
The `Schema/`, `Schematron/`, and configuration files include tracked content.
The local ignore file excludes ZIPs, downloads, legacy `schemas/`, and optional
`source/` staging; it does not make edits to tracked payloads private.

The transformer always reads whatever is currently staged in those folders. No automated acquisition or extraction is performed; users are responsible for ensuring the correct files are present.

---

## Build and Run

Install dependencies and build the project:

```bash
git clone https://github.com/ewrayjohnson/ism2rdf.git
cd ism2rdf
npm install
npm run build
```

Run `npm start` from the repository root to build JavaScript into `dist/` and
generate RDF artifacts in `out/`. For full RDF validation, follow generation
with `npm run compile:rdf`. The npm tarball includes the compiler scripts.
Build the validation bundle separately or obtain a verified bundle for the
same release. See [USAGE.md](USAGE.md#run) for direct launch commands and
validation instructions.

Current runtime behavior:
- Uses staged folders only (`.ciartifacts/Schema` + `.ciartifacts/Schematron`, or legacy `.ciartifacts/schemas` for schema root)
- Writes output under `out/`
- Prints processed XSD and Schematron document counts

The current implementation does not consume source-selection CLI flags (`--source`, `--source-type`, `--source-version`, `--force-refresh`) and does not read `.env` source settings.
