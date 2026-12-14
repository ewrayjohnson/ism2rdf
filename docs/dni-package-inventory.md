# ODNI source inventory for the EDH transformer

Companion to [Sustaining DoD and IC Security Marking Ontologies as XML Standards Evolve](../Security-Marking-Ontology-Maintenance.md). Public archive review, December 13, 2026. The [ODNI catalog](https://archive.dni.gov/index.php/what-we-do/ic-technical-specs) is archived. These are the newest public components I could verify for EDH in the reviewed downloads. Only the responsible authority can confirm the current operational baseline.

## Source selection

Use **one current release per component**. Start with [IC-EDH Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-EDH/IC-EDH-Public-Convenience-2022-DEC-Public.zip) as the public integration baseline. Its 2019-MAR root ships in a December 2022 distribution with newer dependencies. Check subsequent releases against the publishing family's version and revision, record the selected archive digest and path for each input, and replace superseded components as units. Recheck imports, vocabulary references, rule phases and examples together. If the newest sources disagree, stop publication and resolve the conflict with the owner. Never silently substitute an older dependency or select by ZIP timestamp.

| Publisher package | Use in a new EDH release |
|---|---|
| IC-EDH 2019-MAR | Root schema, EDH rules, internal and external examples. |
| ISM 2021-NOVr2022-NOV | ISM, ARH and NTK, 26 vocabulary schemas, their CVEs and the consolidated rule suite. Keep the three namespaces distinct. |
| IC-ID 2021-NOV | Identifier syntax and rules. Preserve the distinction between an identifier value and the IRI naming its definition. |
| ISMCAT 2022-NOV | Six distinct CVEs, tetragraph schema, taxonomy data and rules. Resolve the common taxonomy schema from the bundle. |
| USAgency 2022-JUL | Agency version, two acronym lists, two routing lists and rules. Keep routing lists in the family catalog even where the EDH schema does not import them. |
| IC-SF, AUTHCAT, LIC, MN, ROLE | Inventory as bundled dependencies. Check specification, CVE and rule references before assigning each to a required or optional module. For LIC the two bundled schemas differ from the older standalone download. Use the bundled files for this baseline. |
| ARH V3, NTK 2015-AUG, USAgency 2017-MARr2018-FEB | Historical evidence only. Exclude their files, validators and documentation from the build. |
| Mission Need Taxonomy (MNT) | Related publication examined to distinguish it from the shared taxonomy schema. Its issue and region taxonomies are outside this EDH bundle. Do not import its dependencies by association. |

**Why the separate pages look older.** The [ARH page](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/access-rights-and-handling) lists V3 and the [NTK page](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/need-to-know-metadata) lists 2015-AUG. In [ISM Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISM/ISM-Public-Standalone.zip), see `ISM/Documents/ISM/DesIsmXml.pdf`, Table 51, printed pp. 104–105, entries 1–3 (March 2019, CR-2018-095). ISM consolidated the documentation and Schematron while retaining separate schema files. Both `Schema/ISM/IC-ARH.xsd` and `IC-NTK.xsd` declare version `202111.202211`. Both match the staged files after CRLF normalization. The original manifest at Git revision `f8421ec` identified the exact ISM Standalone archive by SHA-256. Identical files in EDH Convenience and Light prevent attribution of the original copy operation from file content alone.

## Download register

Each family links to its ODNI page. Each edition links directly to its ZIP. Of 33 downloads from 14 pages, 32 passed ZIP integrity checks and matched every file and digest in their internal MD5 inventories. These checks establish consistency, not authenticity. Two requests for ARH Light returned the same truncated ZIP. Its counts remain unknown.

Counts exclude directories. **XSD** counts schemas under the top-level `Schema/` only. **CVE**, **Tax** and **Ex** count XML under CVE, Taxonomy and Examples. **SCH** counts Schematron sources, **XSL** all stylesheets, **XSpec** test files, **Guide** the entire SchemaGuide tree. **Other** includes alternate encodings, support and test schemas, images, readmes, properties and manifests. Versions come from package properties except ARH Light, whose label comes from the page.

| Page | ZIP | Version | Files | XSD | CVE | Tax | SCH | Ex | XSL | XSpec | PDF | Guide | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [IC-EDH](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/ic-enterprise-data-header) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-EDH/IC-EDH-Public-Standalone.zip) | 2019-MAR | 90 | 1 | 0 | 0 | 22 | 2 | 2 | 0 | 5 | 53 | 5 |
| [IC-EDH](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/ic-enterprise-data-header) | [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-EDH/IC-EDH-Public-Convenience-2022-DEC-Public.zip) | 2019-MAR | 1536 | 61 | 47 | 2 | 619 | 54 | 28 | 22 | 40 | 356 | 307 |
| [IC-EDH](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/ic-enterprise-data-header) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-EDH/IC-EDH-Public-Convenience-2022-DEC-Public-Light.zip) | 2019-MAR | 1153 | 61 | 47 | 2 | 619 | 54 | 28 | 22 | 13 | 0 | 307 |
| [ARH](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/access-rights-and-handling) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/India/ARH-_V3_Public.zip) | 3 | 279 | 1 | 0 | 0 | 6 | 2 | 1 | 0 | 3 | 261 | 5 |
| [ARH](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/access-rights-and-handling) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/India/ARH-V3_Public-Light.zip) | V3 | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| [NTK](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/need-to-know-metadata) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Jan2021/NTK/NTK-Public-Standalone.zip) | 2015-AUG | 405 | 3 | 2 | 0 | 55 | 18 | 1 | 0 | 5 | 255 | 66 |
| [NTK](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/need-to-know-metadata) | [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Jan2021/NTK/NTK-Public-Convenience-2018-MAY.zip) | 2015-AUG | 1003 | 36 | 30 | 2 | 473 | 20 | 9 | 0 | 22 | 257 | 154 |
| [NTK](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/need-to-know-metadata) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Jan2021/NTK/NTK-Public-Convenience-2018-MAY-Light.zip) | 2015-AUG | 735 | 36 | 30 | 2 | 473 | 20 | 9 | 0 | 11 | 0 | 154 |
| [ISM](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/information-security-marking-metadata) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISM/ISM-Public-Standalone.zip) | 2021-NOVr2022-NOV | 1221 | 29 | 26 | 0 | 566 | 52 | 19 | 22 | 8 | 280 | 219 |
| [ISM](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/information-security-marking-metadata) | [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISM/ISM-Public-Convenience-2022-DEC-Public.zip) | 2021-NOVr2022-NOV | 1439 | 59 | 47 | 2 | 594 | 52 | 25 | 22 | 33 | 300 | 305 |
| [ISM](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/information-security-marking-metadata) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISM/ISM-Public-Convenience-2022-DEC-Public-Light.zip) | 2021-NOVr2022-NOV | 1120 | 59 | 47 | 2 | 594 | 52 | 25 | 22 | 14 | 0 | 305 |
| [IC-ID](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/intelligence-community-identifier) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-ID/IC-ID-Public-Standalone.zip) | 2021-NOV | 42 | 1 | 0 | 0 | 3 | 0 | 1 | 0 | 4 | 30 | 3 |
| [IC-ID](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/intelligence-community-identifier) | [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-ID/IC-ID-Public-Convenience-2022-DEC-Public.zip) | 2021-NOV | 52 | 3 | 0 | 0 | 6 | 0 | 2 | 0 | 6 | 30 | 5 |
| [IC-ID](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/intelligence-community-identifier) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-ID/IC-ID-Public-Convenience-2022-DEC-Public-Light.zip) | 2021-NOV | 20 | 3 | 0 | 0 | 6 | 0 | 2 | 0 | 4 | 0 | 5 |
| [ISMCAT](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/information-security-marking-country) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISMCAT/ISMCAT-Public-Standalone.zip) | 2022-NOV | 487 | 8 | 6 | 2 | 5 | 0 | 1 | 0 | 6 | 329 | 130 |
| [ISMCAT](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/information-security-marking-country) | [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISMCAT/ISMCAT-Public-Convenience-2022-DEC-Public.zip) | 2022-NOV | 1471 | 60 | 47 | 2 | 594 | 52 | 25 | 22 | 33 | 331 | 305 |
| [ISMCAT](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/information-security-marking-country) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ISMCAT/ISMCAT-Public-Convenience-2022-DEC-Public-Light.zip) | 2022-NOV | 1119 | 60 | 47 | 2 | 594 | 52 | 25 | 22 | 12 | 0 | 305 |
| [USAgency](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/us-agency-acronyms) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/USAgency/USAgency-Public-Standalone.zip) | 2022-JUL | 184 | 5 | 4 | 0 | 9 | 0 | 1 | 0 | 5 | 38 | 122 |
| [USAgency](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/us-agency-acronyms) | [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/USAgency/USAgency-Public-Convenience-2022-DEC-Public.zip) | 2022-JUL | 194 | 7 | 4 | 0 | 12 | 0 | 2 | 0 | 7 | 38 | 124 |
| [USAgency](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/us-agency-acronyms) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/USAgency/USAgency-Public-Convenience-2022-DEC-Public-Light.zip) | 2022-JUL | 154 | 7 | 4 | 0 | 12 | 0 | 2 | 0 | 5 | 0 | 124 |
| [AUTHCAT](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/authority-category) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/AUTHCAT/AUTHCAT-Public-Standalone.zip) | 2018-APR | 157 | 2 | 1 | 0 | 2 | 0 | 1 | 0 | 5 | 36 | 110 |
| [IC-SF](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/intelligence-community-specification-framework) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/IC-SF/IC-SF-Public-Standalone.zip) | 2021-NOV | 78 | 2 | 0 | 0 | 3 | 0 | 1 | 0 | 4 | 65 | 3 |
| [LIC](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/license) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Jan2021/LIC/LIC-Public-Standalone.zip) | 2015-AUG | 278 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 207 | 65 |
| [MN](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/mission-need) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/MN/MN-Public-Standalone.zip) | 2021-NOV | 167 | 3 | 2 | 0 | 4 | 0 | 1 | 0 | 5 | 38 | 114 |
| [MN](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/mission-need) | [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/MN/MN-Public-Convenience-2022-DEC-Public.zip) | 2021-NOV | 177 | 5 | 2 | 0 | 7 | 0 | 2 | 0 | 7 | 38 | 116 |
| [MN](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/mission-need) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/MN/MN-Public-Convenience-2022-DEC-Public-Light.zip) | 2021-NOV | 137 | 5 | 2 | 0 | 7 | 0 | 2 | 0 | 5 | 0 | 116 |
| [ROLE](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/role) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ROLE/ROLE-Public-Standalone.zip) | 2021-NOV | 200 | 8 | 7 | 0 | 5 | 0 | 1 | 0 | 5 | 40 | 134 |
| [ROLE](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/role) | [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ROLE/ROLE-Public-Convenience-2022-DEC-Public.zip) | 2021-NOV | 249 | 15 | 11 | 0 | 17 | 0 | 3 | 0 | 11 | 40 | 152 |
| [ROLE](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/role) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/ROLE/ROLE-Public-Convenience-2022-DEC-Public-Light.zip) | 2021-NOV | 204 | 15 | 11 | 0 | 17 | 0 | 3 | 0 | 6 | 0 | 152 |
| [USAgency-old](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/us-government-agency) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Jan2021/USAgency/USAgency-Public-Standalone.zip) | 2017-MARr2018-FEB | 120 | 5 | 4 | 0 | 3 | 0 | 1 | 0 | 4 | 38 | 65 |
| [MNT](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/mission-need-taxonomy) | [Standalone](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/MNT/MNT-Public-Standalone.zip) | 2022-NOV | 346 | 3 | 0 | 2 | 0 | 0 | 0 | 0 | 5 | 333 | 3 |
| [MNT](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/mission-need-taxonomy) | [Convenience](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/MNT/MNT-Public-Convenience-2022-DEC-Public.zip) | 2022-NOV | 1544 | 67 | 51 | 4 | 596 | 52 | 26 | 22 | 41 | 365 | 320 |
| [MNT](https://archive.dni.gov/index.php/who-we-are/organizations/ic-cio/ic-technical-specifications/mission-need-taxonomy) | [Light](https://archive.dni.gov/files/documents/CIO/ICEA/Dec2022/MNT/MNT-Public-Convenience-2022-DEC-Public-Light.zip) | 2022-NOV | 1151 | 67 | 51 | 4 | 596 | 52 | 26 | 22 | 13 | 0 | 320 |

## Namespace crosswalk

The EDH Convenience `Schema/` tree contains **61 XSDs for 60 target namespaces**. Following `xs:import/@schemaLocation` recursively from IC-EDH reaches 30 files including the root. The [staged release](../.ciartifacts/source-manifest.json) includes all 61 paths. The historical comparison below uses Git revision `f8421ec`, which had 44 paths and 43 namespaces. Each suffix below follows `urn:us:gov:ic:` exactly. Family identifies the folder under `Schema/`. Vocabulary files are in its `CVEGenerated/` subfolder.

At revision `f8421ec`, **Reach** marks a file reached from EDH by schema import, another staged file, or a bundle-only file. **Local** compares the original local copy with the bundle after CRLF normalization. **Standalone** compares raw bytes at the corresponding family path. A dash means no counterpart examined. The two SAR files contribute to one namespace. Reachability alone cannot decide which rules or code lists to ship.

| Family | File | Namespace-suffix | Version | Reach | Local | Standalone |
|---|---|---|---|---|---|---|
| AUTHCAT | `AuthorityCategory.xsd` | `authcat` | 201804 | bundle | — | same |
| AUTHCAT | `CVEnumAuthCatType.xsd` | `cvenum:authcat:authcattype` | 201804 | bundle | — | same |
| IC-EDH | `IC-EDH.xsd` | `edh` | 201903 | import | delta | same |
| IC-ID | `IC-ID.xsd` | `id` | 202111 | import | same | same |
| IC-SF | `HashVerification.xsd` | `sf:hashverification` | 202111 | bundle | — | same |
| IC-SF | `IC-SF.xsd` | `sf` | 202111 | bundle | — | same |
| ISM | `CVEnumISM25X.xsd` | `cvenum:ism:25x` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMAtomicEnergyMarkings.xsd` | `cvenum:ism:atomicEnergyMarkings` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMAttributes.xsd` | `cvenum:ism:attributes` | 202111.202211 | staged | same | same |
| ISM | `CVEnumISMCUIBasic.xsd` | `cvenum:ism:cuibasic` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMCUISpecified.xsd` | `cvenum:ism:cuispecified` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMClassificationAll.xsd` | `cvenum:ism:classification:all` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMClassificationUS.xsd` | `cvenum:ism:classification:us` | 202111.202211 | staged | same | same |
| ISM | `CVEnumISMCompliesWith.xsd` | `cvenum:ism:complieswith` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMDissem.xsd` | `cvenum:ism:dissem` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMDissemCommingled.xsd` | `cvenum:ism:dissem:commingled` | 202111.202211 | staged | same | same |
| ISM | `CVEnumISMDissemCui.xsd` | `cvenum:ism:dissem:cui` | 202111.202211 | staged | same | same |
| ISM | `CVEnumISMDissemIcrm.xsd` | `cvenum:ism:dissem:icrm` | 202111.202211 | staged | same | same |
| ISM | `CVEnumISMElements.xsd` | `cvenum:ism:elements` | 202111.202211 | staged | delta | same |
| ISM | `CVEnumISMExemptFrom.xsd` | `cvenum:ism:exemptfrom` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMHighWaterNATO.xsd` | `cvenum:ism:HighWaterNATO` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMNonIC.xsd` | `cvenum:ism:nonic` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMNonUSControls.xsd` | `cvenum:ism:nonuscontrols` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMNotice.xsd` | `cvenum:ism:notice` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMNoticeProse.xsd` | `cvenum:ism:noticeprose` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMPocType.xsd` | `cvenum:ism:pocType` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMSAR.xsd` | `cvenum:ism:sar` | 202111.202211 | import | delta | same |
| ISM | `CVEnumISMSARAuthorities.xsd` | `cvenum:ism:sar` | 202111.202211 | staged | delta | same |
| ISM | `CVEnumISMSCIControls.xsd` | `cvenum:ism:scicontrols` | 202111.202211 | import | same | same |
| ISM | `CVEnumISMSecondBannerLine.xsd` | `cvenum:ism:secondbannerline` | 202111.202211 | import | same | same |
| ISM | `CVEnumNTKAccessPolicy.xsd` | `cvenum:ntk:accesspolicy` | 202111.202211 | staged | same | same |
| ISM | `CVEnumNTKProfileDes.xsd` | `cvenum:ntk:profiledes` | 202111.202211 | staged | same | same |
| ISM | `IC-ARH.xsd` | `arh` | 202111.202211 | import | same | same |
| ISM | `IC-ISM.xsd` | `ism` | 202111.202211 | import | same | same |
| ISM | `IC-NTK.xsd` | `ntk` | 202111.202211 | import | same | same |
| ISMCAT | `CVEnumISMCATFGIOpen.xsd` | `cvenum:ismcat:fgiopen` | 202211 | import | same | same |
| ISMCAT | `CVEnumISMCATFGIProtected.xsd` | `cvenum:ismcat:fgiprotected` | 202211 | import | same | same |
| ISMCAT | `CVEnumISMCATOwnerProducer.xsd` | `cvenum:ismcat:ownerproducer` | 202211 | import | same | same |
| ISMCAT | `CVEnumISMCATRelTo.xsd` | `cvenum:ismcat:relto` | 202211 | import | same | same |
| ISMCAT | `CVEnumISMCATResponsibleEntity.xsd` | `cvenum:ismcat:responsibleentity` | 202211 | import | same | same |
| ISMCAT | `CVEnumISMCATTetragraph.xsd` | `cvenum:ismcat:tetragraph` | 202211 | staged | same | same |
| ISMCAT | `Tetragraph.xsd` | `taxonomy:catt:tetragraph` | 202211 | staged | same | same |
| LIC | `CVEnumLicLicense.xsd` | `cvenum:lic:license` | 201508 | bundle | — | diff |
| LIC | `LIC.xsd` | `lic` | 201508 | bundle | — | diff |
| MN | `CVEnumMNIssue.xsd` | `cvenum:mn:issue` | 202111 | bundle | — | same |
| MN | `CVEnumMNRegion.xsd` | `cvenum:mn:region` | 202111 | bundle | — | same |
| MN | `MN.xsd` | `mn` | 202111 | bundle | — | same |
| ROLE | `CVEnumROLEC2SFunction.xsd` | `cvenum:role:c2sfunction` | 202111 | bundle | — | same |
| ROLE | `CVEnumROLEC2SScope.xsd` | `cvenum:role:c2sscope` | 202111 | bundle | — | same |
| ROLE | `CVEnumROLEEnterpriseRole.xsd` | `cvenum:role:enterprise:role` | 202111 | bundle | — | same |
| ROLE | `CVEnumROLENamespace.xsd` | `cvenum:role:namespace` | 202111 | bundle | — | same |
| ROLE | `CVEnumROLENebulaNamedRole.xsd` | `cvenum:role:nebula:namedrole` | 202111 | bundle | — | same |
| ROLE | `CVEnumROLEPAASFunction.xsd` | `cvenum:role:paasfunction` | 202111 | bundle | — | same |
| ROLE | `CVEnumROLEPAASScope.xsd` | `cvenum:role:paasscope` | 202111 | bundle | — | same |
| ROLE | `ROLE.xsd` | `role` | 202111 | bundle | — | same |
| Taxonomy | `Taxonomy.xsd` | `taxonomy:common` | 1 | staged | same | — |
| USAgency | `CVEnumAuditRoutingOrg.xsd` | `cvenum:usagency:auditRoutingOrganization` | 202207 | staged | same | same |
| USAgency | `CVEnumAuditRoutingUnique.xsd` | `cvenum:usagency:auditRoutingUnique` | 202207 | staged | same | same |
| USAgency | `CVEnumUSAgencyAcronym.xsd` | `cvenum:usagency:agencyacronym` | 202207 | import | delta | same |
| USAgency | `CVEnumUSGOVAgencyAcronym.xsd` | `cvenum:usagency:usgovagencyacronym` | 202207 | import | same | same |
| USAgency | `USAgency.xsd` | `usagency` | 202207 | import | same | same |

The common taxonomy schema comes from `Schema/Taxonomy/Taxonomy.xsd` in EDH Convenience or Light. The `urn:us:gov:ic:cve` schema in `CVE/CveSchema/CVEXml.xsd` describes the vocabulary document format. Use it to read CVEs. Exclude guide scaffolding (`urn:schema:guide:schema:ismcat` and `urn:schema:guide:schema:pubs`) and example harnesses from the domain model. MNT separately supplies `urn:us:gov:ic:taxonomy:mnt:issue` and `urn:us:gov:ic:taxonomy:mnt:region`.

## Disposition of package contents

| Material in EDH Convenience | Recommended handling |
|---|---|
| 61 domain XSDs | Generate modules by target namespace with source file and declaration provenance. Preserve restrictions and list structure where supported. Report unsupported constructs. Treat the 36 CVE support XSDs and four example XSDs separately. Three support copies of ARH, ISM and NTK differ from their domain files despite matching versions. |
| 47 CVE XML files with CSV and JSON counterparts | Extract term descriptions, codespaces, sources, version and markings from XML. Reconcile each list with the XSD facets. Generate SKOS and OWL once. Use CSV and JSON for cross-checks, never as additional schemes. |
| Two ISMCAT taxonomy XML files | Map the primary taxonomy to a separate versioned membership graph. Compare the expanded view with the denormalized file. Both contain 61 groups and 33 suppression markers. The two views contain 737 and 766 country occurrences respectively. Preserve organizations, suppression, dates and provenance. Never union the views or interpret withheld data as zero members. |
| 619 Schematron files | Start at the nine entry points for AUTHCAT, IC-EDH, IC-ID, IC-SF, ISM, ISMCAT, MN, ROLE and USAgency. Follow includes and phase selections. Publish rule IDs, tests, diagnostics, scope and translation status. Execute only verified SHACL equivalents. Keep original XML validation available. |
| 85 RNG and 79 RNC files | Check alternate grammars for constraints absent from the chosen XSD mapping. Record gaps and retain originals with the XML release. Avoid generating duplicate ontologies. |
| 28 XSL files, BannerMapping.xml, nacs.xml and 22 XSpec tests | Keep compiled validators, rendering logic, support tables and XML test harnesses in the source environment. Run relevant tests there. Any RDF rendering or ordering capability requires its own specification and tests. |
| 54 XML examples | Preserve original fixtures. Select paired RDF cases for relationships the mapping supports. Record expected validation results and any information lost. Instance conversion is separate work. |
| Package properties, README, dependency images and manifest | Read source metadata and preserve original evidence. Generate an RDF installation guide, local dependency catalog, version and digest manifest, coverage report and new dependency diagram. Never reuse the XML checksum list for new files. |

**A vocabulary check that catches false concepts.** In `CVEnumISMCATRelTo.xml`, 341 term values include one marked `regularExpression="true"`. The schema has 340 literal enumerations and a pattern. Treating all 341 strings as codes invents a concept.

All 47 EDH Convenience vocabulary files matched their corresponding domain schemas when compared by value kind. The 2,950 term values comprise 2,942 literal occurrences and eight patterns. Counts include repeated values across schemes. Each of these eight files contains one pattern.

| Family | CVE file stem after `CVEnum` | Literal occurrences |
|---|---|---:|
| ISM | NTKAccessPolicy | 13 |
| ISMCAT | ISMCATFGIOpen | 340 |
| ISMCAT | ISMCATFGIProtected | 340 |
| ISMCAT | ISMCATOwnerProducer | 341 |
| ISMCAT | ISMCATRelTo | 340 |
| ISMCAT | ISMCATTetragraph | 61 |
| ROLE | ROLEC2SFunction | 7 |
| ROLE | ROLEPAASFunction | 7 |

To repeat the check, pair each XML file under `CVE/<family>/` with its namesake under `Schema/<family>/CVEGenerated/`. Separate `Term/Value` entries marked as regular expressions. Compare their text with XSD pattern values and the remaining text with enumeration values, preserving multiplicity within each file. This checks source agreement. Test the resulting RDF separately for code membership and pattern behavior.

## Documentation decisions

The table lists technical PDFs in each Standalone download. Each also carries `SignatureMemo.pdf`. Keep the original approval record with its source release. It confers no approval on generated RDF. Decisions below use the archive inventories, package guides and representative contents pages from EDH, ISM and ISMCAT. They are a classification by purpose, not a line-by-line policy review.

| Family | Technical-PDFs |
|---|---|
| IC-EDH | `DesEdhIcXml.pdf`, `IC-EDHExamples.pdf`, `IC-EDH_Rules.pdf`, `IC-EDH_Schema.pdf` |
| ARH | `DesArhXml.pdf`, `ARH_Rules.pdf` |
| NTK | `DesNtkXml.pdf`, `NTKCVEnums.pdf`, `NTKExamples.pdf`, `NTK_Rules.pdf` |
| ISM | `DesIsmXml.pdf`, `ISMCVEnums.pdf`, `ISMExamples.pdf`, `ISM_Rules.pdf`, `ISM_Schema.pdf`, `ISM_XSL.pdf`, `ISM_XSPEC.pdf` |
| IC-ID | `DesIcIdTxt-Xml.pdf`, `IC-ID_Rules.pdf`, `IC-ID_Schema.pdf` |
| ISMCAT | `CesISMCATXml.pdf`, `ISMCATCVEnums.pdf`, `ISMCAT_Rules.pdf`, `ISMCAT_Schema.pdf`, `TetragraphTaxonomy.pdf` |
| USAgency | `CesUSAgencyXml.pdf`, `USAgencyCVEnums.pdf`, `USAgency_Rules.pdf`, `USAgency_Schema.pdf` |
| AUTHCAT | `AUTHCATCVEnums.pdf`, `AUTHCAT_Rules.pdf`, `AUTHCAT_Schema.pdf`, `CesAuthCatXml.pdf` |
| IC-SF | `DesSfIcXml.pdf`, `IC-SF_Rules.pdf`, `IC-SF_Schema.pdf` |
| LIC | `CesLicXml.pdf`, `LICCVEnums.pdf` |
| MN | `CesMNXml.pdf`, `MNCVEnums.pdf`, `MN_Rules.pdf`, `MN_Schema.pdf` |
| ROLE | `CesRoleXml.pdf`, `ROLECVEnums.pdf`, `ROLE_Rules.pdf`, `ROLE_Schema.pdf` |
| USAgency-old | `CesUSAgencyXml.pdf`, `USAgencyCVEnums.pdf`, `USAgency_Rules.pdf` |
| MNT | `IssueTaxonomy.pdf`, `MNT_Schema.pdf`, `RegionTaxonomy.pdf`, `TesMNTXml.pdf` |

| Source document or section | RDF edition |
|---|---|
| DES, CES and TES purpose, definitions, policy context, change history and normative references | Cite the exact version and section. Copy the unmodified publication when needed for offline use and permitted. Keep XML binding sections intact in that original. Do not silently rewrite policy. |
| Schema PDFs, HTML SchemaGuide, XML namespace declarations, XPath syntax, stylesheet and XSpec manuals | Leave with XML. No transformation needed. Generate term pages from graph definitions with links to the original declarations. |
| Rules PDFs | Index by source rule and phase. Link to approved explanations, including exceptions. Generate coverage and examples from tested mappings. Keep the original Schematron for XML-only checks. |
| CVE and taxonomy PDFs | Link to the official lists and notes. Generate searchable vocabulary and membership views from structured inputs. Flag prose-only qualifications for review. |
| Examples PDFs | Retain XML examples as evidence. Write a small RDF tutorial covering selected examples and known losses. Avoid republishing XML listings as RDF instructions. |
| Package readmes and signature memoranda | Preserve unchanged in the source archive. Write separate loading, validation, provenance and approval instructions for the RDF edition. |

In all nine complete pairs the Light archive drops the SchemaGuide tree and selected PDFs, replaces `README.xhtml` with `LIGHT-README.xhtml` and changes `manifest.md5`. All other shared paths have identical bytes. EDH Light retains all four EDH technical PDFs and one principal specification for each of nine other families. The proposed RDF Light edition can omit XML-specific manuals even where the XML Light edition retains them. Keep all required guidance accessible offline and identify the source package for each reference.

## Changes to the project release boundary

- **Published sources.** The [manifest](../.ciartifacts/source-manifest.json) records 771 files from EDH Convenience. These include the 61 domain schemas, 619 Schematron files, 18 compiled stylesheets, 47 XML vocabularies, 23 schemas reachable from `CVEXml.xsd`, both taxonomies and the package properties. CVE support schemas remain outside the domain loader. The published ISM validator reads the denormalized taxonomy. The separate ARH and NTK distributions are excluded.
- **Membership.** The [primary ISMCAT taxonomy](../.ciartifacts/Taxonomy/ISMCAT/TetragraphTaxonomy.xml) supplies the group records, verification dates and suppression markers. The synthetic development example belongs in tests only.
- **Rule coverage.** The 53 Schematron files outside the ISM family include 22 for EDH itself. All are staged. Nine entry points reach 501 documents, including 451 through ISM. See [conformance evidence](../USAGE.md#conformance-evidence) for execution and coverage tests.
- **Vocabulary integrity.** The official SAR code list excludes the two local additions found at revision `f8421ec`. Both official SAR schemas contribute to one ontology. Load one artifact per graph identifier. The two source paths remain in the manifest for traceability.
- **Require a reason for each dependency.** Distinguish schema imports, validation resources, vocabulary metadata, approved membership data and optional alignments. For example, the [NTK additions](../.ciartifacts/config/convenience-dependencies.json) are packaging choices. Resolve all required references locally in both integrated editions. Do not infer an OWL import merely from co-location.

## Evidence from the proof of concept

The EDH experiment used the repository’s assembled schema tree, including EDH version 201903. That experimental tree contained local edits and development membership data. Its graph counts describe the POC and should not serve as acceptance targets for a public release.

The white paper reports an experiment using Git revision `f8421ecbb722d4ff153ba0d6e1ee9905a5f9d628` of ism2rdf, Node.js 26.13.0 and jsonld 9.0.0. No classified release, production deployment, or independent consumer was evaluated.

### Reproducing the order experiment

Build the revision with `npm run build` in an isolated workspace with dependencies installed. Run `node dist/index.js` with the default configuration. Save the standalone result at `out/jsonld/standalone/Schema/IC-EDH/IC-EDH.jsonld` outside the output tree.

In a test copy of `.ciartifacts/Schema/IC-EDH/IC-EDH.xsd`, exchange the two adjacent element references at lines 178–179 of `EdhType`. Keep their occurrence limits unchanged. Run the same command and compare the two standalone results. For each, parse the JSON and use `jsonld.canonize` with algorithm `URDNA2015` and format `application/n-quads`. Hash the UTF-8 output, including its final newline, with SHA-256.

Both canonical outputs contained 115 lines and yielded the digest below.

`12352fd1a09d2eab62010957e13fb88dc4f55ed3e829d46ae115a204ce3fd549`

The comparison tests information retained by the standalone graph. It does not test a competing generator, run a message through an XML validator, or establish that every schema change disappears. A later mapping that records the sequence explicitly should produce different canonical graphs.

### Interpreting the counts

Count direct includes and phase activations in `.ciartifacts/Schematron/ISM/ISM_XML.sch`. For assertion counts, filter the ISM Schematron convenience graph’s top-level records to `ismsch:Assert`. Count `ismsch:derivedFromConstraint` and `ismsch:translationStatus` on those records only. The build processed 451 Schematron documents including the root. It also flagged 323 facets with missing names. Reviewers should assess those labels against the source before publication.

### Checking candidate rule translations

In `out/jsonld/convenience/Schematron/ISM/ISM_XML.jsonld`, exclude the 142 derived assertions from the initial count of 471. The 329 remaining records contain 265 distinct test strings. Of these records, 300 carry the preserved status. For the 29 without a status, follow the parent rule’s `ismsch:translatedToShape` links and then `sh:property`. Match the emitted property index to the assertion position used by `emitShaclFromSchematron` in [index.ts](../index.ts).

| Property constraint | Assertion records | Property shapes |
|---|---:|---:|
| Presence (`sh:minCount`) | 17 | 34 |
| Equality (`sh:hasValue`) | 7 | 14 |
| Pattern (`sh:pattern`) | 3 | 6 |
| Abstract version checks | 2 | 0 |

Each of the 27 candidates has two property shapes with distinct identifiers but identical paths and constraint values under the same rule. Count each candidate once. None of the 54 parent node shapes declares a SHACL target. For example, ISM-ID-00118 checks the creation date in a particular XML context. A minimum count alone cannot select the applicable element. Supply and test the selection of focus nodes before crediting the translation.

The two other assertions belong to `abs_rule_00041` and `abs_rule_00043`. The emitter skips abstract rules. Trace their concrete uses before judging coverage. This inspection concerns generated records only. It did not execute a validator or establish equivalence.

## Archive fingerprints

SHA-256 covers the downloaded ZIP bytes, including the incomplete ARH Light response, which must never be used as an input. To repeat the comparison, follow the register links, verify each ZIP against its internal manifest, remove only the enclosing family directory for path comparisons and compare uncompressed contents. Compare only within the same family and version. Record any new digest as a candidate release requiring review.

| Family | Edition | Bytes | SHA-256 |
|---|---|---|---|
| IC-EDH | Standalone | 7270142 | `1fa83684d2f1effed52fd1dc565b7be8a404569428f56fc81a97ae575b24f61b` |
| IC-EDH | Convenience | 20864764 | `fdbde1ab91e06acc2c00522e02529ec201ce0733544b3816b3c9fec56490f141` |
| IC-EDH | Light | 8601138 | `6a587f8261bd22ff9acee161f5581078bb142fa61d9650763d0d6554b6a954a1` |
| ARH | Standalone | 11220793 | `584c69148395154fc3dacebd500e5052234169f57b925de735c1da60593d0867` |
| ARH | Light | 9191424 | `970160ac6a6e8d2c5bb14a248569ca5cd027e00b3dd1ddcf1cbc67e2f637e588` |
| NTK | Standalone | 4920111 | `a6b28e11b02dd14123d25dcd4492e51a0bfa2c2b6245701e3be1236a2390159e` |
| NTK | Convenience | 13045612 | `f9c0217e61dc9013102aa40960461147766c721951738823659108cf970f219f` |
| NTK | Light | 6922913 | `486d10e51a69451e2a1c6010feffe8382440d61c02c85786cfbdd01b7aeffcc2` |
| ISM | Standalone | 10967574 | `29362fedb43f85b2d453977d76151bfec81875c9fbb60cd46867eb30004eea81` |
| ISM | Convenience | 18688299 | `0d6764205fe1a3158ba257a3143effe63f8129e22432d6405e117dc7f09fc7f2` |
| ISM | Light | 10926837 | `f859c2f541edbacf5045a1319ff2b425ab37c375d73cc5a2f967fd1b33d0dca6` |
| IC-ID | Standalone | 3512331 | `e674a8673fe7bacab54433310e8aa4b58eda4a3b7c2d807644d8660d9c7dc861` |
| IC-ID | Convenience | 2385139 | `e2e5dd91f3b9292f7ab88ad90826c87ac4d4fe0f0ac41c0f7d56e501e27a5658` |
| IC-ID | Light | 1796140 | `8eb73a89ff4336d2c26cb7193c70a1e922c87784039b6b816f5ff73a6d6708d4` |
| ISMCAT | Standalone | 6815415 | `84d9a6b0574dc17ec733a3cfd7152c6f2d03e0aceb6d942893c3385aed46d71a` |
| ISMCAT | Convenience | 18341506 | `47ac30e50705a87c07327408f0d7d61b2580698f32d36f1f0ce8f12c13dc4134` |
| ISMCAT | Light | 8206381 | `37f0d9a3e31542422f6463d7c6da6816b9f3c74b7253ba66295070e5d989ad31` |
| USAgency | Standalone | 1805310 | `4bf131e447b0cdff36f4e9f3c1d6408ef117fd565340143a1d22355c687012a4` |
| USAgency | Convenience | 3167814 | `dc5114f0e7cb16eb4919fd1b360661aafbc86e4d075327b138c8797adc74310d` |
| USAgency | Light | 2496902 | `f168f9887038d3153776b6c2f3da1a24ea35feca2cb45c94ff1a18cbec7dc523` |
| AUTHCAT | Standalone | 1881261 | `9a80427273bb5d8a5c2e3c6e8ed076db5c47520493ffb44c9e67c010e3b53f23` |
| IC-SF | Standalone | 4227134 | `8f8f87f90035ad77d5c4793c63082f3ed92b33071d66f971821391b579e84a8a` |
| LIC | Standalone | 3506718 | `6de02f2964c4905adb782e238e1879d3d091e8dd7083d60d49738f727dad8587` |
| MN | Standalone | 3997504 | `633926e65e9d67e59043cda265f6b0360c96e93635dbddbaf232929555a926e1` |
| MN | Convenience | 2909316 | `b73cbbe64e63474e7e33e86d2facc1afdc5dad5bf5ae13bce20f489fb6dde3ec` |
| MN | Light | 2283819 | `0f4af6e6ce5c5d833cc1ec19dc7b98ec552305dc86214c2f756cdcf5710975c2` |
| ROLE | Standalone | 4075164 | `9666341b7285338431561bdec6abb7e9f28ae6e332de48ebf8008d39d6ebf8e2` |
| ROLE | Convenience | 4386195 | `02183759eb82b5c074e44aa230f62d01180ed80849f0a0d4c63912690d583b1d` |
| ROLE | Light | 2887889 | `b1423cee56b83a65b806aeef7efac2be64fbc1d60cc6333c56a1cbef79f5da5c` |
| USAgency-old | Standalone | 1984934 | `169026995e93c2e4ca5525655114d7795a7460461164b35982341156e85babde` |
| MNT | Standalone | 5788850 | `4a3d382a86feb6dc080d5feec14b6be6019db088aa9583986b7863f10ef4d4fd` |
| MNT | Convenience | 21036736 | `5e5dc4c639ab3b2aa9d3e66b71d4f88539774fa9d7a595bdd827f3d4ba6d365e` |
| MNT | Light | 8413225 | `f81cb7b00b9727d72f68d164aa0f083d09cf3b606a20c0c566ebc276754fc4b1` |
