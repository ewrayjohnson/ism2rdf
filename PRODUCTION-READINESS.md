<style>
@page {
  margin: 1in;
  @bottom-center {
    content: "Page " counter(page) " of " counter(pages);
    font-family: Aptos, "Segoe UI", sans-serif;
    font-size: 8pt;
  }
}
body { font-family: Aptos, "Segoe UI", sans-serif; font-size: 10pt; line-height: 1.6; }
h1, h2, h3 { page-break-after: avoid; }
table, figure { page-break-inside: avoid; }
</style>

# Production Readiness Report

**ism2rdf · Proposed production name edhxml2rdf**<br>
E. Wray Johnson · Draft for DoD, IC and NSOWG review · 14 December 2026

## Release recommendation

**Continue engineering use. Hold authoritative publication and enclave deployment.** The transformer can generate the public Enterprise Data Header (EDH) ontologies and evaluate all 474 staged Schematron assertions on ordered RDF. The immediate production risk is that a consuming system can report success without testing an applicable rule.

### A release decision that can go wrong

We submitted a document containing only `<doc/>` to the AUTHCAT profile. The XML command returned exit code 0, recorded zero fired rules and reported `no-errors`. The RDF command evaluated the same document after projection and returned exit code 2 with “No applicable assertions.” A pipeline that reads only the XML exit code could accept an unchecked document.

Require an explicit result for each mandatory profile. When no rule applies, distinguish an expected exclusion from an incomplete evaluation. The release authority should approve the profile and its exceptions before deployment.

| Intended use | Decision | Conditions |
|---|---|---|
| Public ontology generation and review | Proceed | Use the pinned release, a fresh output directory and reviewed configuration. |
| RDF rule evaluation | Engineering use | Require the ordered instance profile, supplied extension and matching reference graphs. |
| Operational exchange validation | Retain approved XML procedures | Check the schema and all required rule families and phases. Review applicability and findings together. |
| Authoritative DoD and IC publication | Hold | Close the release findings on page 4 and obtain a named authority’s acceptance. |
| Disconnected deployment | Hold | Demonstrate offline installation and local regeneration in the target environment. |

### Assessment boundary

This review covers the December 2022 public IC-EDH Convenience distribution and the working tree based on Git revision `f8421ec`. The tree includes uncommitted changes. Neither that revision alone nor package version 1.0.0 identifies the assessed build. No classified source set, production service or enclave was assessed. The transformer does not authorize access or determine releasability.


## Conformance evidence

**All 86 Node test entries passed, with no failures or skips.** Lint and the TypeScript build passed. The [source manifest](.ciartifacts/source-manifest.json) records SHA-256 digests for the publisher’s archive and 771 staged files.

| Question | Observed result | Scope |
|---|---|---|
| Did the build process the release? | 61 domain schemas produced 60 ontologies. Nine Schematron roots reached 501 of 619 files. | Two SAR schemas share a namespace. The 118 detached rule files reside in deleted directories. |
| Can a consumer detect a violation from RDF? | The supplied SHACL extension reproduced a failure for every one of the 474 concrete assertions. | Twenty of those checks also run in SHACL Core. A Core-only processor can skip the remaining 454. |
| Were positive outcomes tested? | 468 assertions passed on a matching occurrence. Six prohibit their triggering context. | Paired examples for each prohibition show the finding appears and clears as the condition changes. |
| Were XML findings preserved? | All 474 evidence shapes detected their own injected failure and accepted clean evidence. | This checks the report separately from the conditions that caused it. |
| Were complete examples exercised? | Two public EDH examples each fired 19 rules without EDH diagnostics. | Other families require separate selection under the exchange profile. |

### How to read the results

The [differential suite](test/schematron-differential.test.mjs) compares rule application counts and each failure’s identity, location and severity. It uses synthetic instance data and isolated changes to companion vocabularies, schemas and taxonomies. The suite runs the published TYPECHECK phase for one malformed Boolean because the default stylesheet can raise a cast error first.

For ISM-ID-00236, repeating a country code can violate a rule. The projection preserves the attribute string, so the extension can detect both occurrences. A graph that stores only distinct country identifiers loses the distinction.

**The evidence covers this release and these inputs.** The XML and RDF paths share SaxonJS. Before claiming processor portability, repeat the comparisons independently. The full suite exercises nine default validators and nine ISM phase variants. It does not test every possible document in every phase.


## Installation and reproducibility

### Two separate installation paths

The review used Windows, Node.js 26.13.0 and npm 11.20.0. An isolated copy of the working tree excluded prior outputs, compiled code and installed dependencies. We ran `npm ci --offline`, `npm run lint` and `npm --offline test`. The test command rebuilt the transformer, regenerated the graphs, compiled the RDF bundle and ran the suites.

We also packed the built project and installed the tarball with production dependencies in an empty consumer directory. The installed command generated 60 ontologies. After local compilation, the RDF validator evaluated 15 distinct assertions on the internal EDH example and returned a conforming report. The XML count of 19 refers to fired rules, a different measure.

**Both installs relied on a populated npm cache.** Earlier attempts with missing cache entries failed. The offline option limits npm fetching. It does not demonstrate isolation of the entire system or establish that an enclave can install the package from supplied media.

### What matched across builds

The isolated build was compared separately with the workspace and consumer builds. Both comparisons produced the following results.

| Output | Result | Release implication |
|---|---|---|
| Standalone TriG | 54 of 563 files differed in text. | All matched after RDF dataset canonicalization. |
| Convenience TriG | 60 of 562 files differed in text. | All matched after the same URDNA2015 comparison. |
| RDF validation bundle | 60 of 69 files matched byte for byte. All nine compiled programs differed. | Build timestamps and temporary paths appear in the compiled output. A separate execution comparison is needed for each candidate. |
| Dependency selection | The source lockfile selected core-js 3.42.0. The consumer install selected 3.51.0. | Pin the deployment dependency set and verify it with the packaged command. |

### Packaging decision

The npm tarball contains compiler scripts. The 69-file validation bundle requires a separate build. Decide whether the release authority will distribute a verified bundle or require local compilation with pinned tools. Inspect compiled metadata for host paths before distribution. Use byte hashes for delivery integrity and canonical RDF comparisons for graph equivalence.

## Conditions for production approval

The following responsibilities are proposed. The sponsor should name an accountable person for each and require evidence from the same tagged release candidate.

| Release condition | Proposed owner and acceptance evidence |
|---|---|
| **1. Resolve ambiguous validation outcomes** | **Validation lead.** Specify mandatory profiles, allowed exclusions and warning handling. Test the zero-rule example, wrong profile, missing references and failed validator. Prevent any incomplete required check from being reported as successful. |
| **2. Identify and verify the release** | **Release maintainer.** Build from a clean tag. Pin dependencies, sign the inventory and checksums, and verify the installed package and compiled bundle. Publish from a fresh directory so stale files cannot be included. |
| **3. Confirm rule behavior independently** | **Specification owners and independent reviewers.** Repeat the 474 comparisons with a second processor. Review the six prohibitions, synthetic companion data and representative exchange profiles. Record discrepancies and approved exceptions. |
| **4. Demonstrate operational recovery** | **Platform and security leads.** Agree on capacity limits. Test malformed and oversized inputs, concurrent runs, interrupted generation and rollback. Demonstrate restoration of the last approved release. |
| **5. Establish authority and support** | **Sponsoring authority.** Approve mappings, namespaces and supported releases. Assign primary and backup maintainers, defect intake and authority to withdraw a release. |

### Additional conditions by deployment

**Disconnected environments.** Supply a self-contained dependency source. Demonstrate installation from an empty cache with external access disabled. Rebuild using an approved local vocabulary change and retain the evidence inside the enclave.

**Publication editions.** The run flagged 349 facets without preferred names. Review them against the sources and document intentional omissions. Verify each advertised edition’s contents and examples. Light packaging and automated companion documentation remain outside the demonstrated capability.

### Next decision

Reassess when the five release conditions have documented outcomes. Record the exact build, operating scope, unresolved exceptions, rollback target and approving authority. Use the [conformance procedure](USAGE.md#conformance-evidence) and the [whitepaper’s acceptance criteria](Security-Marking-Ontology-Maintenance.md#8-release-acceptance-and-continuing-support) as the review baseline.
