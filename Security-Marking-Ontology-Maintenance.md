<style>
@page {
  margin: 1in;
  @bottom-center {
    content: "Page " counter(page) " of " counter(pages);
    font-family: Aptos, "Segoe UI", sans-serif;
    font-size: 8pt;
  }
}

body {
  font-family: Aptos, "Segoe UI", sans-serif;
  font-size: 10pt;
  line-height: 1.6;
}

h1, h2, h3, h4 {
  page-break-after: avoid;
}

table, figure {
  page-break-inside: avoid;
}
</style>

# Sustaining DoD and IC Security Marking Ontologies as XML Standards Evolve

**E. Wray Johnson**<br>
[wray.johnson@gmail.com](mailto:wray.johnson@gmail.com) · [LinkedIn](https://www.linkedin.com/in/e-wray-j-6a56a1/)

*White paper for the Department of Defense, the Intelligence Community, and the NSOWG*

## Abstract

When a vocabulary owner changes a code, every application that uses it needs to know where the change applies. The Department of Defense (DoD) and the Intelligence Community (IC) can reuse the definitions in approved XML releases by generating a coordinated set of Resource Description Framework (RDF) ontologies from the Enterprise Data Header (EDH) and its dependencies.

**Proposal for consideration.** In support of the Security Marking Subgroup’s objective to produce a security marking ontology, this paper proposes further development of the existing ism2rdf proof of concept (PoC) as a sustainable means of generating and maintaining that ontology as authoritative XML specifications evolve. It also recommends renaming the transformer **edhxml2rdf** to reflect its expanded scope.

The supplied extension reproduced a failure for each of the 474 concrete assertions in the staged public release using ordered RDF. The [production readiness report in Appendix B](#appendix-b-production-readiness-report) recommends continued engineering use. Defer authoritative publication and enclave deployment until the responsible organizations verify the release package, resolve ambiguous validation outcomes and establish continuing support.

## 1. The decision that outlasts the first release

Suppose a vocabulary owner adds a tetragraph, a four-character group code, to the list of permitted release destinations. An analyst needs to find which properties accept the code. A reviewer needs evidence that the change left the list of responsible countries untouched. Neither can infer permission to share a particular report from the presence of the code.

For a shared baseline, one publisher can generate and review the update for everyone. If an enclave alone holds the approved list, it must perform that work locally. A common transformer lets both teams apply the same mapping and run the same checks.

The risk is a shared mistake. If the transformer adds the code to both lists, every installation can reproduce the same error. An independent reviewer must compare each result with the approved source.

## 2. What the XML publication model already solves

The [Office of the Director of National Intelligence (ODNI)](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/information-security-marking-metadata) traces Information Security Markings (ISM) to the late 1990s. By 2011, the [IC Enterprise Authorization Attribute Set](https://archive.dni.gov/files/documents/CIO/ICEA/IC_Tech_Spec_Attributes_v1_121411_PUBLIC.pdf) cited ISM.XML version 7.0.

The [IC technical specifications catalog](https://archive.dni.gov/index.php/what-we-do/ic-technical-specs) describes how policy and mission needs shape releases. Registry entries specify each version’s status and validity period. Public records cannot establish which release an enclave uses today.

The DDMSence Java library [includes an ISM schema](https://github.com/imintel/ddmsence/blob/master/src/main/resources/data/schemas/5.0/ISM/IC-ISM.xsd) and [documents Schematron validation](https://ddmsence.urizone.net/documentation-schematron.jsp). Generating ontologies from existing releases lets programs add graph queries while partners retain established XML tools.

### From IC specifications to joint DoD and IC use

In [*National Security Ontology Foundry* (May 28, 2026, slide 20)](https://ncor-network.org/presentations/stids2026/Track%20A%20Talk%3A%20National%20Security%20Ontology%20Foundry.pdf#page=20), J. Neil Otte traces the working group’s history from the 2016 IC charter to joint DoD and IC work in 2019. [Slide 38](https://ncor-network.org/presentations/stids2026/Track%20A%20Talk%3A%20National%20Security%20Ontology%20Foundry.pdf#page=38) names the National Security Ontology Working Group (NSOWG) and directs participants to the DIOWG workspace.

The group’s remit is broader than the IC exchange specifications. [ODNI’s Enterprise Data Header guidance](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/ic-enterprise-data-header) calls for assessing and documenting differences outside the IC. For example, a DoD program could reuse the IC definition of a responsible entity while requiring its own approved organization codes.

### The precedent for independent vocabulary releases

ODNI’s [CVE Encoding Specification for ISM Country Codes and Tetragraphs (ISMCAT.CES)](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/information-security-marking-country) describes a familiar maintenance problem. Several specifications depended on the same lists. A change forced coordinated edits and new releases of the consuming specifications. Separating Controlled Vocabulary Enumerations (CVEs) gave vocabulary owners a way to publish changes independently.

### A companion pattern for ontological data

ISMCAT.CES specifies how to encode approved country codes and tetragraphs in XML. This paper proposes E. Wray Johnson’s [*A Prescriptive Pattern for Encoding Controlled Vocabulary Enumeration (CVE) for Ontological Data*](Prescriptive%20_CVE_Pattern.pdf) as the **RDF/OWL companion to ISMCAT.CES and similar IC vocabulary specifications**. It shows ontology developers how to express which codes a property permits and how to connect each code to its meaning.

The same pattern applies to agency acronyms and dissemination controls. Each approved release supplies the values. The transformer generates their Resource Description Framework (RDF) representation.

New trigraphs and tetragraphs in supported lists should require regeneration alone. A new schema construct may require engineering changes.

### Extending the existing IC CIO publication model

The December 2022 public ISM distribution illustrates how one release serves several audiences. A developer can load the XML schema, a tester can run Schematron checks, and a reviewer can read a PDF explaining the rules. All three can refer to the same version of the specification. ODNI’s [ISM release page](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/information-security-marking-metadata) makes both the technical artifacts and the accompanying documentation relevant to conformance.

Inspection of the three archived ZIP files for version V2021-NOVr2022-NOV shows how the IC CIO accommodated different deployment needs.

| Distribution | What the recipient receives |
|---|---|
| [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISM/ISM-Public-Standalone.zip) | The ISM materials and a guide explaining how to assemble them with compatible versions of dependent specifications. |
| [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISM/ISM-Public-Convenience-2022-DEC-Public.zip) | ISM and its dependencies, including supporting vocabulary files, taxonomy data, companion publications, and a navigable HTML schema guide. |
| [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISM/ISM-Public-Convenience-2022-DEC-Public-Light.zip) | The dependencies and core ISM documents, with fewer companion publications and no HTML schema guide. |

The standalone package contains an approval memorandum and seven technical PDFs covering the encoding specification, enumerations, examples, rules, schema, XSL transformations, and XSpec tests. Its XHTML guide helps readers navigate the extracted files. The package also supplies version properties and a checksum manifest.

The rules PDF lets a reviewer read a constraint. The Schematron files let a validator execute it. RDF users need the same distinction. A searchable rule record should tell them which validator can actually run the check and where to find the approved explanation.

### What belongs together in a release

One XML namespace does not necessarily correspond to one download. The [ARH page](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/access-rights-and-handling) lists version 3 and the [NTK page](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/need-to-know-metadata) lists August 2015. The March 2019 change summary in the ISM encoding specification records the consolidation of ARH and NTK documentation and Schematron into ISM (Table 51, pp. 104–105). ISM Standalone supplies all three schemas under their distinct namespaces. An RDF publisher should release those modules together and preserve the relationships among them.

The [EDH Convenience ZIP](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-EDH/IC-EDH-Public-Convenience-2022-DEC-Public.zip) illustrates the opposite risk. Its main schema directory contains 61 XSD files. Following schema imports from EDH reaches only 30, including EDH itself. Import traversal misses resources used by rules and documentation. Converting every file indiscriminately would also pull in example schemas and duplicate support files from other directories. The [package inventory and namespace crosswalk](docs/dni-package-inventory.md) identifies the source of each module and distinguishes these uses.

**Light preserves the technical content.** Comparing EDH Convenience with [EDH Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-EDH/IC-EDH-Public-Convenience-2022-DEC-Public-Light.zip) shows exactly where the savings come from. Light omits 356 schema guide files and 27 of 40 PDFs. It supplies its own readme and checksum manifest. The remaining files, including the rules, examples, vocabularies and taxonomy data, are byte-for-byte identical. All nine complete pairs examined follow this pattern of reducing documentation.

**A practical test for the publisher.** In the archived EDH release, the release-destination vocabulary contains 341 entries. One is a regular expression describing a family of values. The corresponding schema lists 340 literal values and a pattern. Turning all 341 entries into codes would invent a code and lose the rule for recognizing valid values. Compare the [structured vocabulary and schema](docs/dni-package-inventory.md#disposition-of-package-contents) before accepting the generated graph.

The archived publications establish a precedent for packaging. ODNI endorsement of the proposed RDF mappings remains a separate decision.

## 3. Why the Enterprise Data Header matters

Two reports may carry identical classification and dissemination markings. One has a separate need-to-know condition. They came from different organizations, and only one is included in the document being exchanged. A tool comparing their Information Security Markings (ISM) alone could correctly report a match while missing every one of those differences.

The [IC Enterprise Data Header (EDH)](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/ic-enterprise-data-header) supplies the exchange context. In the staged schema, each header identifies an item, gives its creation time, and records one or two responsible entities with their roles. Access Rights and Handling (ARH) brings marking attributes together with optional Need-to-Know (NTK) information. An external header identifies an item elsewhere and excludes its values from the containing document’s marking roll-up.

![EDH imports ARH, NTK, ISM, IC-ID, an ISMCAT country vocabulary and USAgency. Both ARH and NTK reuse ISM.](docs/edh-namespaces.svg)

*Figure 1. Direct XML schema imports in the staged EDH release. Each green box represents one or more vocabulary namespaces. An arrow shows a dependency, not an access decision.*

Follow the two paths to the ISM Country Codes and Tetragraphs (ISMCAT) vocabularies. EDH draws the country of a responsible entity from one enumeration. ISM draws on four others, including the one for release destinations. A value permitted in one context does not automatically become valid in another.

**EDH defines the scope of the exchange.** Starting at ISM reaches the marking vocabularies but misses the specifications that import ISM. Starting at EDH reaches ARH, NTK, and ISM together with the identifier and agency namespaces. Transforming this set together lets reviewers verify that every reference to a shared term resolves to the same definition.

## 4. What a transformer preserves

Suppose an approved release adds a trigraph to the responsible-entity vocabulary. A reviewer should be able to find its code and definition, identify the property that uses it, and confirm that unrelated vocabularies have not changed. That is a more demanding test than finding the new string somewhere in a generated file.

The POC implements the companion pattern from Section 2 for supported enumerations. A property points to a datatype whose Web Ontology Language (OWL) enumeration lists the permitted literal values. A source link connects that datatype to a Simple Knowledge Organization System (SKOS) concept scheme. A consumer can look up the trigraph in that scheme to find its label and definition when supplied. The same trigraph can occur in several schemes without making their permitted value sets interchangeable.

A group’s membership can change while its tetragraph remains valid. The POC therefore processes membership records separately. A membership update should change the relevant records without renaming the concept or copying membership lists into every vocabulary that uses the code. Historical analysis also requires retaining the membership baseline that applied at the time of an exchange.

### What the existing implementation demonstrates

Both the ISM and EDH convenience graphs declared the classification property. Only the EDH graph also declared the item identifier, responsible entity, ARH security element and NTK access element. These declarations tell an application which terms it can use. Identifying who produced a particular report requires the report’s own data.

**The POC now processes all nine rule families.** The [staged EDH package](docs/dni-package-inventory.md#changes-to-the-project-release-boundary) supplies 61 domain schemas that produce 60 schema ontologies. Starting at each Schematron entry point reaches 501 of 619 files, including 451 through ISM and 19 through EDH itself. The inventory lists the 118 files in deleted directories separately. An ISM-only build would miss 34 concrete assertions across the other eight families.

**The POC packages individual graphs.** It writes each schema ontology with import references and again with imported content merged. It processes Schematron documents separately. Its EDH convenience graph also includes configured NTK vocabularies and supplementary membership data. These choices illustrate how to assemble a graph. They leave open which graphs, rule suites, source references and instructions a recipient needs to use a release. The POC has no Light edition.

**Validation follows the selected exchange profile.** The published XML validators produce findings that the tool records in JSON-LD. A separate [Shapes Constraint Language (SHACL)](https://www.w3.org/TR/shacl/) extension evaluates ordered RDF directly, including the dependencies needed by each family. Either route requires selecting the applicable families and phases. Running EDH alone leaves ISM checks outstanding. The transformer makes no access decisions.

### How to build three editions from one release

**Generate each module once.** Record its source package, version, file paths and checksums. The two SAR schemas, for example, contribute to one namespace. Publish one module with references to both files. Keep vocabulary schemes, membership records and rule suites separately identifiable so reviewers can trace each change. Record which dependencies the schema imports, which a validation rule needs and which the publisher adds for a particular use. Only the first category follows directly from schema imports.

Build a release inventory for each specification family. For EDH, start with its own schema and rules. Follow imports and rule includes, resolve references to vocabulary files, and identify the approved membership data needed by the selected checks. Record the reason for every addition. For example, an NTK rule may require a list of access policies even though the NTK schema does not import that list. The package must make the list available without adding a fictitious schema dependency.

| Edition | What the publisher supplies | How the recipient uses it |
|---|---|---|
| Standalone | The family’s own modules, vocabularies, rule catalog, supported shapes, examples and guide. A manifest identifies external dependencies by version and digest. | A team maintaining its own collection can install one family and resolve the rest from its local catalog. ISM Standalone includes ARH and NTK. EDH Standalone references that family. |
| Convenience | The root family and every required dependency, each included once. Add a local catalog, loading instructions, full RDF reference, worked examples and relevant source publications for offline use. | A team can load and check the integrated collection without network access. Where a consumer needs a single graph, supply a tested merged view of the root alongside the modules. |
| Light | The same modules, data, shapes, rule coverage, examples and local catalog as Convenience. Keep essential instructions, source references, notices and limitations. Omit bulky reference pages and optional companion publications. | A team with limited storage gets the same graph and validation results. It can consult the full guide separately. |

Assemble Convenience from the exact Standalone modules listed in the release inventory. Derive Light by removing only approved documentation items and generating its own readme and manifest. A single merged file loses the boundaries a reviewer needs to trace a definition. Merging every dependency at every level also repeats content. Keep the modules as the basis for comparison and test any merged view against them. If documentation accounts for little of the RDF release size, publish Light as a selectable download from the same inventory and measure the savings before maintaining a separate archive.

### Which documentation needs an RDF counterpart?

An implementer looking up an EDH identifier needs its meaning, the property that represents it and the checks that apply. The XML schema guide explains where the identifier occurs in an XML document. A separate RDF guide should show how to query the property and disclose that the mapping loses its position relative to the timestamp (Section 5).

| Material | Treatment in the RDF release |
|---|---|
| Approved definitions, policy explanations, exceptions and change history | Cite the applicable section and release. Include unchanged originals where offline readers need them and distribution permits. Clearly identify the authority and scope of any approval memorandum. |
| XML schema listings, namespace syntax, HTML schema diagrams, XSL rendering instructions and XSpec test manuals | Leave these with the XML release. They require no RDF transformation. Link to them when a check or rendering step still depends on XML. |
| Vocabulary tables, taxonomy listings and rule collections | Generate searchable views from structured source data and the tested mappings. Link each entry to its source. Have reviewers flag qualifications found only in prose. |
| XML examples and package instructions | Keep the XML fixtures for validation. Write RDF loading instructions and selected examples with expected query and validation results. Label any illustrative instance mapping separately. |

For example, the ISM rules PDF organizes checks by validation phase. The RDF guide should let readers find ISM-ID-00236, see what counts as a duplicate and identify the data and processor needed to detect one. Generate each coverage entry from the tests used for release acceptance. Keep that information in Light.

JSON-LD, Turtle, N-Triples and TriG are serialization choices within an edition. Keep curated alignments separate and check their links after regeneration.

### The validation knowledge encoded in Schematron

An XML schema can permit an attribute while a Schematron rule warns that its use is deprecated. Both statements can be true. A producer may need to read older records and still discourage the attribute in new ones. An ontology that merely declares the attribute loses that distinction. Removing it altogether would lose the ability to describe the older records.

The ISM family alone accounts for 566 staged Schematron files. Its [entry point](.ciartifacts/Schematron/ISM/ISM_XML.sch) directly includes **420 rule files and 30 reusable patterns**. The rule files span 314 U.S. Government, 53 NTK, 39 general, 11 DoD, and 3 IC entries. A reusable pattern can supply several concrete checks. Counting files therefore answers a different question from counting assertions.

The entry point defines nine validation phases. A phase selects the patterns a validator runs for a particular purpose. For example, 74 patterns participate in structure checks, 306 in value checks, and 46 in roll-up checks. A pattern can participate in several phases, so adding these counts would overstate the number of distinct patterns.

| ISM rule | What a validator checks | Result |
|---|---|---|
| ISM-ID-00452 | The schema permits the NTK version attribute, but the rule flags its use as deprecated. | Structure warning |
| ISM-ID-00416 | An NTK access profile containing a profile value or vocabulary type must also identify the specification that defines the profile. | Structure error if missing |
| ISM-ID-00236 | A marking attribute covered by the rule must not repeat a token, even if the token itself is valid. | Value error if repeated |

The first two rules show why declaring NTK terms is only part of the work. One guides migration. The other makes a field mandatory under specific circumstances. A consumer needs the context, test, severity, and explanation to respond correctly.

### What the conformance tests establish

An RDF consumer can ask whether an XML validator reported an error, or it can examine the data itself. The difference matters when no XML report accompanies the data. In the second case the POC builds an ordered tree in memory from RDF statements and evaluates the source conditions against it. Reference vocabularies and taxonomies arrive as RDF as well.

The [test suites](USAGE.md#conformance-evidence) count concrete assertions after resolving reusable patterns and inherited rules. Each use retains its own context. Of the 474 assertions, 440 belong to ISM. The following results apply to the staged public release.

| Question | Evidence |
|---|---|
| Can each assertion be traced to executable XML? | All 474 match a published validator condition and diagnostic. Tests exercise nine default validators and nine ISM phase variants. |
| Can RDF preserve the finding? | For each of 474 assertions, a SHACL shape accepts clean evidence and detects an injected failure. The tests check diagnostic identity and severity. |
| Can RDF detect a violation independently? | The supplied SHACL extension reproduced failures for all 474 assertions. Twenty also have portable SHACL Core expressions. Running Core alone leaves 454 checks unevaluated. |
| Do the two paths agree? | The tests compare application counts and each failure’s identity, location and severity. They exercise both exchange documents and isolated changes to companion data. |

### What remains before endorsement

The suite demonstrated a passing occurrence for 468 assertions. Six prohibit the very condition that selects them. For example, ISM-ID-00452 selects an obsolete NTK version attribute and warns whenever it appears. The correct positive example removes the attribute. The [conformance record](USAGE.md#conformance-evidence) distinguishes these six cases from successful evaluations on matching nodes.

**Preserve the conditions of the result.** A recipient needs the ordered instance data, the compiled extension and the correct release of its reference graphs. A generic SHACL processor may silently skip the extension. The issuer should publish the tested combination, name supported profiles and include examples that expose missing dependencies or lost order.

Both test paths use the same XPath engine. An independent team should repeat the comparisons with another processor and representative local data before endorsement. The results establish agreement on the tested cases for this public release. They cannot establish equivalence for every document or future release.

## 5. Should RDF/OWL become the authoritative standard?

**Retain the existing XML release as the exchange baseline.** A community could author a richer RDF model and generate schemas, rules, and documentation from it. That approach deserves consideration where several formats share one owner. It is a different proposition from reconstructing XML from today’s ontology. The distinction is testable.

### A controlled test of reversibility

In the EDH schema, the identifier must precede the creation timestamp. We ran the POC twice, swapping only those two declarations in a test copy for the second run. The required XML sequence changed. The [comparison of the two graphs](docs/dni-package-inventory.md#reproducing-the-order-experiment) showed that **both contained the same 115 RDF statements**, even though the JSON-LD files looked different.

A reverse transformer given that graph alone receives the same input in both cases. Whichever order it chooses, it will be wrong for one of them. [RDF can represent order](https://www.w3.org/TR/rdf11-concepts/#section-rdf-graph) through explicit structures. The result identifies a gap in this mapping, not a limit on what RDF can express. It also cautions against using the forward output as a complete specification.

There is also a difference in what a missing value means. An XML validator can reject a document that omits a required identifier. Under [OWL’s open-world semantics](https://www.w3.org/TR/owl2-primer/), the absence of an assertion can mean the identifier is unknown. A graph constraint can test for its presence, but the ontology alone cannot establish full XML conformance.

### Why validation needs a separate test

Rule **ISM-ID-00236** illustrates a different risk at the instance level. If an application converts two occurrences of one code into identical triples, the set contains only one triple. The duplicate then escapes detection. Retaining the lexical value or modeling individual occurrences can avoid that loss. This example describes a possible message conversion, distinct from the schema experiment.

The [paired example](test/fixtures/schematron-cases.xml) uses `USA` once and then twice in the owner-producer attribute. The XML validator and the RDF extension both detect the duplicate because the projection retains the entire attribute string. If a consumer stores only one triple per distinct country, the repetition disappears. Even a correct reverse transformer cannot infer how many times the sender supplied that code.

### What a change of authority would require

An RDF-first standard could preserve sequence, lexical forms, and rule contexts through an explicit XML binding. Someone would need to maintain that binding, resolve conflicts, and synchronize changes with vocabulary owners who still publish XML.

Enclaves with restricted vocabularies would need a local process to maintain the model and generate compatible XML. Forward generation lets them retain their current source packages.

Even programs that never adopt RDF could be affected. Well-formed XML can break existing parsers and XPath expressions if a namespace or element position changes. A round trip through the generator’s own tools would leave that risk untested.

Before changing authority, test regenerated packages with independent consumers and local vocabulary variants. Verify that both validation suites accept and reject the same records for the same reasons.

### Keep the route for feedback open

Send definition errors to vocabulary owners and mapping defects to maintainers with regression tests. Keep application-specific inferences in separately reviewed extensions.

A new standard could begin with an ontology. A program could also export a specific XML message from graph data using explicit ordering rules and recipient tests. Neither requires maintaining two editable versions of existing standards.

### How the generated ontologies fit the Foundry

The [University at Buffalo](https://www.buffalo.edu/news/releases/2024/02/department-of-defense-ontology.html) describes Barry Smith’s leadership in developing Basic Formal Ontology (BFO) and the 2024 DoD and IC selection of BFO and Common Core Ontology (CCO) as baseline standards for formal ontology. [Otte’s Foundry presentation, slide 15](https://ncor-network.org/presentations/stids2026/Track%20A%20Talk%3A%20National%20Security%20Ontology%20Foundry.pdf#page=15), illustrates how domain ontologies can align with both while reusing authoritative sources.

For EDH, two judgments require separate review. Does the graph preserve a marking as the XML specification defines it? What kind of entity bears that marking? The POC’s CCO bridge treats a subject bearing `ism:classification` as an Information Content Entity. Reviewers should test that interpretation across uses of the property. This limited mapping establishes neither full BFO/CCO alignment nor Foundry acceptance.

## 6. Generating where the source is held

This proposal assumes some approved vocabularies are available only inside secure enclaves. Public sources cannot verify their contents. Local generation is valuable wherever a central publisher lacks access.

The proposed operating model distributes reviewed software, dependencies, configuration guidance, and releasable tests through approved channels. Once dependencies are provisioned, the POC reads locally staged sources without downloading specifications. Local operators can generate in a clean workspace, compare concepts with the authorized enumeration, and investigate differences before publishing within their environment.

Two enclaves can legitimately produce different concepts. Each should retain a local record of source versions, tool build, configuration and review results. Logs and comparisons can reveal restricted vocabulary changes. Keep them under local controls and use synthetic examples to report defects where possible.

## 7. Further development of ism2rdf

The proposed name **edhxml2rdf** (Enterprise Data Header XML to RDF Transformer) reflects the scope in Figure 1. To show how the work supports the federal mandate, the NSOWG should identify the applicable requirements and link each to a deliverable and an acceptance test. Specification owners should resolve disputed meanings. A designated maintainer should assemble releases for independent review.

**Organize volunteer contributions by rule family.** Give each team the tested assertions, source references and an independent reviewer. Add boundary cases and check the expected result against the specification. Have another team reproduce the baseline offline and verify the vocabulary change in Section 1. Keep examples, decisions and tests together.

**Use artificial intelligence (AI) to accelerate repetitive work.** An assistant can group similar XPath expressions, draft SHACL shapes and propose boundary cases. For example, expand the duplicate-token tests to cover changes in whitespace and token order. Reviewers should derive expected outcomes from the original Schematron and confirm that the proposed tests detect a missed violation. Use only tools approved for the source material.

**Hardening** should make failures visible and recoverable. Pin and review dependencies, reject missing required imports, and build each release in a clean directory. Publish only after checks pass so a failed build cannot mix old and new artifacts. Record input hashes, configuration, tool version, and test results. Supply signed release packages and tested rollback instructions for connected and disconnected users.

**Endorsement** should identify the responsible authority, tool release, approved mappings, and supported source versions. Policy and vocabulary owners retain authority over content. Endorsement does not authorize local deployment or access to information.

### Production readiness assessment

The [14 December 2026 assessment in Appendix B](#appendix-b-production-readiness-report) examined the public IC-EDH Convenience release with the current working tree. All 86 Node test entries passed. The build and lint checks also passed. The assessment supports engineering use of the transformer while the approved XML procedures remain in force for operational exchanges.

**A successful command can leave a document unchecked.** The review submitted a document containing only `<doc/>` to the AUTHCAT profile. The XML command reported `no-errors` and returned exit code 0. Its report showed that zero rules fired. After projection, the RDF command returned exit code 2 because no assertion applied. A receiving system that checked only the XML exit code could accept the document without evaluating a single requirement.

The specification owner should identify which profiles must apply to each exchange. For every required profile, the receiving system should record what ran, what failed and why any check was inapplicable. An unexpected absence of results should prevent acceptance until the reviewer resolves it.

| Release question | What the assessment found | What the publisher should do |
|---|---|---|
| Can another team reproduce the graphs? | All 1,125 TriG files matched after RDF canonicalization. The text differed in 114 files. | Compare canonical graphs across builds. Use signed byte hashes to verify the files delivered to recipients. |
| Can a recipient reproduce the validator? | All nine compiled programs differed across builds. The source and packaged installations also selected different versions of a dependency. | Pin deployment dependencies and verify the exact bundle or local compilation procedure recipients will use. |
| Can an enclave install it independently? | Both installation paths relied on a populated npm cache. No enclave was assessed. | Install from approved media with an empty cache and external access disabled. Repeat a local vocabulary change. |

**Before endorsement**, the sponsor should name the responsible authority and maintainers. Require independent processor comparisons, operating limits and a demonstrated rollback on the same tagged candidate. The assessed working tree contained uncommitted changes. Its package version alone cannot identify that candidate.

## 8. Release acceptance and continuing support

Apply the [five production approval conditions](#conditions-for-production-approval) to a single tagged candidate. An independent reviewer should reproduce the baseline and trace each graph change.

| Release check | Required evidence |
|---|---|
| Add a trigraph and a tetragraph to selected CVEs. | The approved schemes gain the expected values. Unrelated schemes remain unchanged. No code edit is needed. |
| Change a group’s membership. | The membership record changes while the vocabulary identifier remains stable. |
| Compare two EDH examples with identical ISM markings. | Reviewers identify the relationships expressed by the ontology and those requiring instance data or additional mappings. |
| Compare the modules with the assembled EDH graph. | Direct and indirect ISM references resolve to the same identifiers and definitions from the recorded release. |
| Install Standalone with its declared dependencies. | A clean local installation resolves every required reference and produces the same domain statements and rule results as Convenience. A missing dependency identifies the affected check. |
| Compare Convenience and Light offline. | Technical payload hashes match. The same examples yield identical query results, warnings and errors by phase. Every omission appears on the approved documentation list. Record the size saved. |
| Trace a term and an extension rule using Light. | The reader can identify the source, required processor and reference graphs. Generated guidance is clearly distinguished from approved source text. |
| Verify each concrete assertion and its RDF implementation. | Compare application counts, identifiers, locations and severity by profile. For prohibitions, show that removing the triggering context clears the finding. |
| Repeat the build in a disconnected test environment. | Operators document local dependencies, reproduce the expected graph, and retain the release record locally. |
| Remove a required import during a test build. | The build identifies the missing dependency and leaves the last accepted release intact. |

**Release acceptance.** Block publication for missing relationships, unexplained vocabulary changes, unexpected zero-rule runs or results that contradict approved tests. Record exceptions, the approving authority and the rollback target.

**Continuing support.** Assign a maintainer and backup for each module. Publish test results, known limitations and changes affecting consumers. Track unresolved defects, review time and checks awaiting verification.

## Conclusion

With each new XML release, teams should be able to regenerate EDH and its dependencies together, trace changes to their sources, and verify that unrelated terms remain stable.

The Security Marking Subgroup could work with specification owners and contributors to prepare ism2rdf for production, seek formal endorsement of the transformer and its verified mappings, and agree on who will maintain them. Each release could include the tested ontologies, the required XML validators and the evidence supporting that release.

## Appendix A. 75 reasons to deliver a transformer

Items 1–18 describe what the proof of concept does today. Items 19–37 describe benefits to test in use. Items 38–75 propose work for contributors and reviewers. The numbering identifies each item for discussion.

### Demonstrated capabilities of ism2rdf

1. Generate OWL declarations for supported schema elements, types and attributes.
2. Express supported local attribute cardinalities as OWL restrictions.
3. List permitted literal values in enumerated RDF datatypes.
4. Publish codes as SKOS concepts with labels and definitions where available.
5. Link each generated enumeration datatype to its vocabulary scheme.
6. Derive SHACL patterns from supported XML Schema facets.
7. Carry selected version, publisher and marking information into ontology headers.
8. Combine declarations from multiple schema files that share a target namespace.
9. Normalize resource identifiers while preserving literal values and local-name case.
10. Retain import references in standalone graphs and assemble imports in convenience graphs.
11. Export membership records separately from the code lists that use them.
12. Make Schematron phases, rules, assertions and reports searchable as RDF.
13. Show how an abstract rule applies after substituting its parameters.
14. Link recognized terms in rule expressions to their schema definitions.
15. Evaluate all 474 staged assertions on ordered RDF with the SHACL extension.
16. Identify the 20 constraints that can also run in a SHACL Core processor.
17. Write JSON-LD, Turtle, N-Triples and TriG from the assembled graphs.
18. Record SHA-256 payload hashes for paired TriG and TDF artifacts.

The paired examples verify the direct checks on the tested inputs. Other inputs and releases require further testing. The proposed HTTPS namespace requires community agreement. The TDF wrapper provides no encryption.

### Expected benefits for programs and vocabulary owners

19. Let graph applications use published definitions while partners continue exchanging XML.
20. Let an analyst find which properties permit a particular country code.
21. Help reviewers distinguish a release destination from a responsible entity’s country.
22. Connect a report’s marking to its wider EDH context when instance data is available.
23. Let a vocabulary owner add a code to a supported list without changing transformer code.
24. Update group membership without renaming the group or editing every list that uses it.
25. Help maintainers distinguish a change in a source definition from a change in its mapping.
26. Apply one reviewed correction wherever the affected schema construct recurs.
27. Let a new specification reuse mappings for constructs already supported.
28. Give DoD programs a place to document local extensions while retaining shared IC definitions.

### Expected benefits for classified and disconnected teams

29. Let an enclave generate concepts from an approved list unavailable to a central publisher.
30. Keep logs and graph comparisons that reveal restricted changes inside the enclave.
31. Continue generation during connectivity interruptions once dependencies are provisioned.
32. Let local authorities choose when to adopt an approved vocabulary release.
33. Explain differences between local and shared results using locally retained release records.
34. Use synthetic cases to reproduce defects without disclosing restricted codes.
35. Give disconnected reviewers access to the definitions needed to interpret a graph.
36. Let a local team assess a proposed vocabulary change before deploying it.
37. Let teams with identical approved sources share a reviewed baseline and avoid duplicate builds.

### Proposed work on authority and semantic fidelity

38. Link each applicable federal requirement to a deliverable, a reviewer and an acceptance test.
39. Ask the NSOWG to record where DoD and IC interpretations agree and where they differ.
40. Route definition errors to source owners and transformation defects to maintainers.
41. Trace each generated term to its source release, file and declaration.
42. Document which XML distinctions the graph loses, including element order.
43. Test that a vocabulary pattern never becomes a literal code.
44. Distinguish withheld membership information from an explicitly empty group.
45. Review BFO and CCO alignments independently of the XML mappings.
46. Test the separate CCO bridge against examples of what can bear a classification.
47. Record who endorsed each mapping and the scope of that endorsement.

### Proposed work on validation and publication

48. Reconcile the rule inventory with source entry points, includes and active phases.
49. Trace derived assertions to their source without counting them twice in coverage totals.
50. Distinguish portable constraints, extension requirements and checks awaiting review.
51. Compare passing and failing cases by rule identity, phase, severity and result.
52. Test whether a repeated token survives conversion so a validator can detect it.
53. Ask an independent team to compare generated values directly with the approved lists.
54. Verify that a change to one vocabulary leaves unrelated schemes unchanged.
55. Record which dependencies come from schemas, validation rules or publication choices.
56. Verify that installed Standalone modules reproduce the integrated Convenience graph.
57. Require identical technical payloads and validation results in Convenience and Light.
58. Report missing dependencies before publication and preserve the last accepted release.
59. Generate term pages from the released graphs and link them to approved definitions.
60. Generate the rule coverage guide from the same results used for release acceptance.
61. Keep XML-specific manuals with their source and identify when readers still need them.
62. Label generated explanations separately from approved guidance.
63. Publish worked examples showing which questions require instance data.

### Proposed work for volunteers and maintainers

64. Divide the remaining work into rule families that contributors can tackle independently.
65. Give each module a maintainer and a backup who can reproduce its release.
66. Train new contributors with a source rule, paired inputs and independently verified results.
67. Keep the rationale for disputed mappings beside the tests that capture their resolution.
68. Give reviewers a clean build procedure they can run without the original developer.
69. Track unresolved discrepancies by impact on consumers and assign each an owner.

### Proposed uses of AI under independent review

70. Group similar XPath expressions to identify opportunities for reusable mappings.
71. Draft SHACL candidates for specialists to compare with the full XML rule context.
72. Propose boundary cases that exercise exceptions, missing values and repeated tokens.
73. Draft release notes from verified changes and flag claims without a source reference.
74. Help maintainers locate rules and examples affected by a proposed schema change.
75. Compare assisted and unassisted work on similar cases, including review time and errors.

Use only tools approved for the material. Independent reviewers should derive expected outcomes from the original specifications and validators before examining AI-generated proposals.

## Appendix B. Production Readiness Report

**ism2rdf · Proposed production name edhxml2rdf**<br>
E. Wray Johnson · Draft for DoD, IC and NSOWG review · 14 December 2026

### Release recommendation

**Continue engineering use. Hold authoritative publication and enclave deployment.** The transformer can generate the public Enterprise Data Header (EDH) ontologies and evaluate all 474 staged Schematron assertions on ordered RDF. The immediate production risk is that a consuming system can report success without testing an applicable rule.

#### A release decision that can go wrong

We submitted a document containing only `<doc/>` to the AUTHCAT profile. The XML command returned exit code 0, recorded zero fired rules and reported `no-errors`. The RDF command evaluated the same document after projection and returned exit code 2 with “No applicable assertions.” A pipeline that reads only the XML exit code could accept an unchecked document.

Require an explicit result for each mandatory profile. When no rule applies, distinguish an expected exclusion from an incomplete evaluation. The release authority should approve the profile and its exceptions before deployment.

| Intended use | Decision | Conditions |
|---|---|---|
| Public ontology generation and review | Proceed | Use the pinned release, a fresh output directory and reviewed configuration. |
| RDF rule evaluation | Engineering use | Require the ordered instance profile, supplied extension and matching reference graphs. |
| Operational exchange validation | Retain approved XML procedures | Check the schema and all required rule families and phases. Review applicability and findings together. |
| Authoritative DoD and IC publication | Hold | Meet the [five approval conditions](#conditions-for-production-approval) and obtain a named authority’s acceptance. |
| Disconnected deployment | Hold | Demonstrate offline installation and local regeneration in the target environment. |

#### Assessment boundary

This review covers the December 2022 public IC-EDH Convenience distribution and the working tree based on Git revision `f8421ec`. The tree includes uncommitted changes. Neither that revision alone nor package version 1.0.0 identifies the assessed build. No classified source set, production service or enclave was assessed. The transformer does not authorize access or determine releasability.

### Conformance evidence

**All 86 Node test entries passed, with no failures or skips.** Lint and the TypeScript build passed. The [source manifest](.ciartifacts/source-manifest.json) records SHA-256 digests for the publisher’s archive and 771 staged files.

| Question | Observed result | Scope |
|---|---|---|
| Did the build process the release? | 61 domain schemas produced 60 ontologies. Nine Schematron roots reached 501 of 619 files. | Two SAR schemas share a namespace. The 118 detached rule files reside in deleted directories. |
| Can a consumer detect a violation from RDF? | The supplied SHACL extension reproduced a failure for every one of the 474 concrete assertions. | Twenty of those checks also run in SHACL Core. A Core-only processor can skip the remaining 454. |
| Were positive outcomes tested? | 468 assertions passed on a matching occurrence. Six prohibit their triggering context. | Paired examples for each prohibition show the finding appears and clears as the condition changes. |
| Were XML findings preserved? | All 474 evidence shapes detected their own injected failure and accepted clean evidence. | This checks the report separately from the conditions that caused it. |
| Were complete examples exercised? | Two public EDH examples each fired 19 rules without EDH diagnostics. | Other families require separate selection under the exchange profile. |

#### How to read the results

The [differential suite](test/schematron-differential.test.mjs) compares rule application counts and each failure’s identity, location and severity. It uses synthetic instance data and isolated changes to companion vocabularies, schemas and taxonomies. The suite runs the published TYPECHECK phase for one malformed Boolean because the default stylesheet can raise a cast error first.

For ISM-ID-00236, repeating a country code can violate a rule. The projection preserves the attribute string, so the extension can detect both occurrences. A graph that stores only distinct country identifiers loses the distinction.

**The evidence covers this release and these inputs.** The XML and RDF paths share SaxonJS. Before claiming processor portability, repeat the comparisons independently. The full suite exercises nine default validators and nine ISM phase variants. It does not test every possible document in every phase.

### Installation and reproducibility

#### Two separate installation paths

The review used Windows, Node.js 26.13.0 and npm 11.20.0. An isolated copy of the working tree excluded prior outputs, compiled code and installed dependencies. We ran `npm ci --offline`, `npm run lint` and `npm --offline test`. The test command rebuilt the transformer, regenerated the graphs, compiled the RDF bundle and ran the suites.

We also packed the built project and installed the tarball with production dependencies in an empty consumer directory. The installed command generated 60 ontologies. After local compilation, the RDF validator evaluated 15 distinct assertions on the internal EDH example and returned a conforming report. The XML count of 19 refers to fired rules, a different measure.

**Both installs relied on a populated npm cache.** Earlier attempts with missing cache entries failed. The offline option limits npm fetching. It does not demonstrate isolation of the entire system or establish that an enclave can install the package from supplied media.

#### What matched across builds

The isolated build was compared separately with the workspace and consumer builds. Both comparisons produced the following results.

| Output | Result | Release implication |
|---|---|---|
| Standalone TriG | 54 of 563 files differed in text. | All matched after RDF dataset canonicalization. |
| Convenience TriG | 60 of 562 files differed in text. | All matched after the same URDNA2015 comparison. |
| RDF validation bundle | 60 of 69 files matched byte for byte. All nine compiled programs differed. | Build timestamps and temporary paths appear in the compiled output. A separate execution comparison is needed for each candidate. |
| Dependency selection | The source lockfile selected core-js 3.42.0. The consumer install selected 3.51.0. | Pin the deployment dependency set and verify it with the packaged command. |

#### Packaging decision

The npm tarball contains compiler scripts. The 69-file validation bundle requires a separate build. Decide whether the release authority will distribute a verified bundle or require local compilation with pinned tools. Inspect compiled metadata for host paths before distribution. Use byte hashes for delivery integrity and canonical RDF comparisons for graph equivalence.

### Conditions for production approval

The following responsibilities are proposed. The sponsor should name an accountable person for each and require evidence from the same tagged release candidate.

| Release condition | Proposed owner and acceptance evidence |
|---|---|
| **1. Resolve ambiguous validation outcomes** | **Validation lead.** Specify mandatory profiles, allowed exclusions and warning handling. Test the zero-rule example, wrong profile, missing references and failed validator. Prevent any incomplete required check from being reported as successful. |
| **2. Identify and verify the release** | **Release maintainer.** Build from a clean tag. Pin dependencies, sign the inventory and checksums, and verify the installed package and compiled bundle. Publish from a fresh directory so stale files cannot be included. |
| **3. Confirm rule behavior independently** | **Specification owners and independent reviewers.** Repeat the 474 comparisons with a second processor. Review the six prohibitions, synthetic companion data and representative exchange profiles. Record discrepancies and approved exceptions. |
| **4. Demonstrate operational recovery** | **Platform and security leads.** Agree on capacity limits. Test malformed and oversized inputs, concurrent runs, interrupted generation and rollback. Demonstrate restoration of the last approved release. |
| **5. Establish authority and support** | **Sponsoring authority.** Approve mappings, namespaces and supported releases. Assign primary and backup maintainers, defect intake and authority to withdraw a release. |

#### Additional conditions by deployment

**Disconnected environments.** Supply a self-contained dependency source. Demonstrate installation from an empty cache with external access disabled. Rebuild using an approved local vocabulary change and retain the evidence inside the enclave.

**Publication editions.** The run flagged 349 facets without preferred names. Review them against the sources and document intentional omissions. Verify each advertised edition’s contents and examples. Light packaging and automated companion documentation remain outside the demonstrated capability.

#### Next decision

Reassess when the five release conditions have documented outcomes. Record the exact build, operating scope, unresolved exceptions, rollback target and approving authority. Use the [conformance procedure](USAGE.md#conformance-evidence) and the [acceptance criteria in Section 8](#8-release-acceptance-and-continuing-support) as the review baseline.
