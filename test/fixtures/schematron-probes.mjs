// Synthetic XML fragments for exercising the public rules. Values are
// deliberately contradictory. These are not examples of valid markings.
const ns = ['ism', 'ntk', 'arh', 'edh', 'usagency', 'uias', 'sfhashv'].map(prefix =>
  'xmlns:' + prefix + '="urn:us:gov:ic:' + (prefix === 'sfhashv' ? 'sf:hashverification' : prefix) + '"').join(' ');
const attrs = values => Object.entries(values).filter(([, v]) => v !== undefined)
  .map(([k, v]) => ' ism:' + k + '="' + v + '"').join('');
const parts = (...list) => list.map(values => '<part' + attrs(values) + '/>').join('');
const resource = (values, content = '') => '<doc ' + ns + attrs({
  resourceElement: true, compliesWith: 'USGov USDOD USIC USA-CUI USA-CUI-ONLY', classification: 'S',
  createDate: '2020-01-01', ...values,
}) + '>' + content + '</doc>';
const tokens = {
  disseminationControls: 'OC EYES FOUO REL NF RELIDO DISPLAYONLY IMC PR DSEN FISA DS IMCON_RSEN LES-NF LES LEI OC-USGOV PROPIN SSI RSEN RAWFISA ACCM DL_ONLY',
  SCIcontrols: 'SI SI-G SI-G-ABCD TK TK-BLFH TK-IDIT TK-KAND HCS HCS-O HCS-P HCS-X HCS-P-ABC KLM KLM-R-ABC RSV GEOCAP',
  atomicEnergyMarkings: 'RD RD-CNWDI FRD DCNI UCNI TFNI CNWDI NNPI',
  nonICmarkings: 'SBU SBU-NF XD ND DSEN FISA DS LES LES-NF LEI SSI NNPI EXEMPT_FROM_ICD501_DISCOVERY',
  nonUSControls: 'NATO NATO-AEA AEA NATO-TS NATO-S NATO-C NATO-R NATO-U',
  ownerProducer: 'USA AUS GBR CAN NZL NATO', releasableTo: 'USA AUS GBR CAN NZL NATO', displayOnlyTo: 'USA AUS GBR CAN NZL NATO',
  cuiBasic: 'AC AWP PRIVILEGE COMSEC', cuiSpecified: 'AC AWP PRIVILEGE COMSEC',
  noticeType: 'DoD-Dist-A DoD-Dist-B DoD-Dist-C DoD-Dist-D DoD-Dist-E DoD-Dist-F ITAR-EAR',
  declassException: '25X1-EO-12951 50X1-HUM 50X2-WMD',
  SARIdentifier: 'SAR-DOD:ABC SAR-DOD:TS:ABC SAR-DOD:S:ABC SAR-DOD:C:ABC',
};
const details = {
  classificationReason: 'X', classifiedBy: 'X', derivativelyClassifiedBy: 'X', derivedFrom: 'X',
  compilationReason: 'X', externalNotice: true, unregisteredNoticeType: 'X', exemptFrom: 'X', pocType: 'X',
  hasApproximateMarkings: true, noAggregation: true, cuiControlledBy: 'X', cuiDecontrolDate: '2000-01-01',
  cuiDecontrolEvent: 'X', secondBannerLine: 'X', handleViaChannels: 'X', noticeProseID: 'X',
  highWaterNATO: 'X', joint: true, FGIsourceOpen: 'USA AUS', FGIsourceProtected: 'USA AUS',
  declassDate: '2000-01-01', declassEvent: 'X', noticeDate: '2020-01-02', noticeReason: 'X',
};
const broad = { ...tokens, ...details };
const invalid = Object.fromEntries(Object.keys(tokens).map(k => [k, 'INVALID INVALID']));
const single = Object.entries(tokens).flatMap(([key, values]) =>
  values.split(' ').map(value => ({ [key]: value })));
const classifications = ['U', 'C', 'S', 'TS', 'R', 'X'].map(classification => ({ classification }));
const vocab = ['datasphere:mn:issue', 'datasphere:mn:region', 'organization:usa-agency',
  'datasphere:license', 'datasphere:rac', 'role:enterpriseRole'];
function ntkCases() {
  const policy = p => '<ntk:AccessPolicy>urn:us:gov:ic:aces:ntk:' + p + '</ntk:AccessPolicy>';
  const profile = p => '<ntk:ProfileDes>urn:us:gov:ic:ntk:profile:' + p + '</ntk:ProfileDes>';
  const group = content => '<ntk:AccessProfile>' + content + '</ntk:AccessProfile>';
  const value = v => '<ntk:AccessProfileValue ntk:qualifier="bad" ntk:vocabulary="' + v + '">INVALID</ntk:AccessProfileValue>';
  const type = (v, version) => '<ntk:VocabularyType ntk:name="' + v + '" ntk:source="bad" ntk:sourceVersion="' + version + '"/>';
  return '<ntk:ExternalAccess/><ntk:RequiresAnyOf/><ntk:Access>' +
    group(policy('propin:2')) + group(policy('propin:')) + group(profile('invalid')) +
    ['xd', 'oc', 'mn', 'propin:1', 'ico', 'permissive', 'restrictive', 'rac',
      'enterprise:role:permissive', 'enterprise:role:restrictive'].map(p =>
      group(policy(p) + profile('invalid') + '<ntk:VocabularyType/>' + value('bad'))).join('') +
    ['agencydissem', 'datasphere', 'grp-ind'].map(p => group(profile(p) + '<ntk:VocabularyType/>' + value('bad'))).join('') +
    group('<ntk:VocabularyType ntk:name=""/><ntk:VocabularyType ntk:name="bad:x"/>' + vocab.map(value).join('')) +
    group(policy('mn') + vocab.map((v, i) => type(v, i + 1) + type(v, i + 8)).join('')) +
    '</ntk:Access>';
}

export const otherFamilies = '<edh:Edh ' + ns + ' edh:role=" ">' +
  '<edh:DataItemCreateDateTime>2025-01-01T00:00:00</edh:DataItemCreateDateTime><arh:Security ism:createDate="2010-01-01"/>' +
  '<edh:Country>USA</edh:Country><edh:Organization>INVALID</edh:Organization>' +
  '<sfhashv:HashVerification><sfhashv:TotalHash sfhashv:totalBlocks="2"/><sfhashv:BlockHash/></sfhashv:HashVerification>' +
  '<usagency:USAgency uias:adminOrganization="USA.OPIC" uias:auditRoutingOrganization="USA.OPIC" uias:dutyOrganization="USA.OPIC" ' +
  'usagency:usagency="USA.OPIC" usagency:usgovagency="USA.OPIC">USA.OPIC</usagency:USAgency></edh:Edh>';

const lengthLimits = Object.fromEntries(('classificationReason classifiedBy compilationReason declassEvent ' +
  'derivativelyClassifiedBy derivedFrom noticeReason unregisteredNoticeType').split(' ').map(name => [name, 'X'.repeat(4097)]));
const invalidTypes = Object.fromEntries(('atomicEnergyMarkings classification exemptFrom declassException displayOnlyTo ' +
  'disseminationControls FGIsourceOpen FGIsourceProtected nonICmarkings nonUSControls noticeType ownerProducer pocType ' +
  'releasableTo SARIdentifier SCIcontrols cuiBasic cuiSpecified secondBannerLine compliesWith').split(' ').map(name => [name, '!']));
const releases = { releasableTo: 'USA GBR', displayOnlyTo: 'USA GBR', disseminationControls: 'REL DISPLAYONLY' };
const subset = parts({ releasableTo: 'USA CAN', displayOnlyTo: 'USA CAN', disseminationControls: 'REL DISPLAYONLY' });
const deprecated = Object.fromEntries(('classification disseminationControls FGIsourceOpen FGIsourceProtected ' +
  'nonICmarkings ownerProducer releasableTo displayOnlyTo SARIdentifier SCIcontrols declassException ' +
  'atomicEnergyMarkings nonUSControls cuiBasic cuiSpecified secondBannerLine noticeType').split(' ').map(k => [k, 'OLD']));
// Positive examples target particular conditions. Other checks may still fire.
function matchingProfiles() {
  const definitions = [
    ['organization:usa-agency', 'USA.ABMC', '202207', 'usagency:agencyacronym'],
    ['datasphere:mn:issue', 'CN', '202111', 'mn:issue'],
    ['datasphere:mn:region', 'AFce', '202111', 'mn:region'],
    ['datasphere:license', 'osc1', '201508', 'lic:license'],
    ['datasphere:rac', 'IC_DATA', '201804', 'authcat:authcattype'],
    ['role:enterpriseRole', 'ALEP', '202111', 'role:enterprise:role'],
    ['group:iaaems', 'SAMPLE'],
  ];
  const profile = (policy, desc, values) => {
    let content = '<ntk:AccessPolicy>urn:us:gov:ic:aces:ntk:' + policy + '</ntk:AccessPolicy>';
    if (desc) content += '<ntk:ProfileDes>urn:us:gov:ic:ntk:profile:' + desc + '</ntk:ProfileDes>';
    for (const i of values) {
      const [name, , version, source] = definitions[i];
      content += '<ntk:VocabularyType ntk:name="' + name + '"' +
        (source ? ' ntk:source="urn:us:gov:ic:cvenum:' + source + '" ntk:sourceVersion="' + version + '"' : '') + '/>';
    }
    for (const i of values) {
      const [name, value] = definitions[i];
      content += '<ntk:AccessProfileValue ntk:vocabulary="' + name + '"' +
        (i === 0 ? ' ntk:qualifier="originator"' : '') + '>' + value + '</ntk:AccessProfileValue>';
    }
    return '<ntk:AccessProfile>' + content + '</ntk:AccessProfile>';
  };
  return '<ntk:ExternalAccess ntk:externalReference="true"/><ntk:Access><ntk:RequiresAnyOf><ntk:AccessProfileList>' +
    profile('mn', 'datasphere', [1, 2]) + profile('rac', 'datasphere', [4]) + profile('nd', 'datasphere', [3]) +
    profile('oc', 'agencydissem', [0]) + profile('xd', 'agencydissem', [0]) + profile('ico', '', []) +
    ['propin:2', 'permissive', 'restrictive'].map(p => profile(p, 'grp-ind', [6])).join('') +
    ['permissive', 'restrictive'].map(p => profile('enterprise:role:' + p, 'role', [5])).join('') +
    '</ntk:AccessProfileList></ntk:RequiresAnyOf></ntk:Access>';
}
const rollup = {
  disseminationControls: 'OC IMC NF PR DSEN FISA RS RSEN IMCON_RSEN RAWFISA AC WAIVED',
  nonICmarkings: 'DS ND LES SSI', atomicEnergyMarkings: 'RD RD-CNWDI RD-SG-1 DCNI UCNI',
  SCIcontrols: 'TK TK-BLFH SI SI-G RSV RSV-ABC BUR MVL KLM KLM-A',
  cuiBasic: 'PRIVILEGE PROPIN', cuiSpecified: 'FISA SSI', SARIdentifier: 'SAR-DOD:TEST',
  FGIsourceProtected: 'FGI', declassException: 'AEA', externalNotice: false,
  noticeType: 'DoD-Dist-B ITAR-EAR RD CNWDI DS IMC FISA RSEN SSI LES GEOCAP RAWFISA IMCON_RSEN',
};
export const otherPositive = '<doc ' + ns + '><sfhashv:HashVerification><sfhashv:TotalHash sfhashv:totalBlocks="1"/>' +
  '<sfhashv:BlockHash/></sfhashv:HashVerification><usagency:USAgency uias:adminOrganization="USA.ABMC" ' +
  'uias:auditRoutingOrganization="USA.ABMC" uias:dutyOrganization="USA.ABMC" usagency:usagency="USA.ABMC" ' +
  'usagency:usgovagency="USA.ABMC">USA.ABMC</usagency:USAgency></doc>';
// Each pair differs only in the prohibited root, attribute or missing
// roll-up token. The positive partner must stop matching that rule.
export const prohibitions = {
  'IC-EDH-ID-00004': ['edh:Edh', 'doc'].map(tag => '<' + tag + ' ' + ns + '/>'),
  'ISM-ID-00449': ['arh:Security', 'doc'].map(tag => '<' + tag + ' ' + ns + '/>'),
  'ISM-ID-00450': [' arh:DESVersion="201903"', ''].map(a => '<doc ' + ns + a + '/>'),
  'ISM-ID-00452': [' ntk:DESVersion="201903"', ''].map(a => '<doc ' + ns + a + '/>'),
  'ISM-ID-00066': [undefined, 'FOUO'].map(disseminationControls =>
    resource({ classification: 'U', compliesWith: 'USGov', disseminationControls }, parts({ disseminationControls: 'FOUO' }))),
  'ISM-ID-00528': [undefined, 'EXEMPT_FROM_ICD501_DISCOVERY'].map(disseminationControls =>
    resource({ disseminationControls }, parts({ disseminationControls: 'EXEMPT_FROM_ICD501_DISCOVERY' }))),
};

export const probes = {
  rollup: resource({ disseminationControls: 'EYES OC-USGOV' }, parts(
    { atomicEnergyMarkings: 'FRD RD-SG-1 FRD-SG-1', nonICmarkings: 'XD LES', disseminationControls: 'REL RS OC EXEMPT_FROM_ICD501_DISCOVERY' },
    { ownerProducer: 'FGI CAN' }, { nonICmarkings: 'INVALID', excludeFromRollup: true },
    { declassException: 'AEA', declassEvent: 'X' }, { ownerProducer: 'USA', releasableTo: 'USA' },
    { SCIcontrols: 'KLM-A BUR MVL' }, { classification: 'U', nonICmarkings: 'ACCM' },
    { FGIsourceOpen: 'NATO' }, { ownerProducer: 'NATO', highWaterNATO: 'NATO-TS' },
    { ownerProducer: 'NATO USA' }, { ownerProducer: 'USA', joint: true },
    { disseminationControls: 'AC AWP' }, { secondBannerLine: 'HVCO' }, { cuiSpecified: 'FISA SSI' })),
  notices: resource({ classification: 'U', atomicEnergyMarkings: 'FRD FRD-SG-1 RD-SG-1',
    disseminationControls: 'FOUO RAWFISA', nonICmarkings: 'SSI', cuiBasic: 'PROPIN' },
    parts({ noticeType: 'RD FRD DS FISA LES LES-NF CNWDI SSI GEOCAP RAWFISA RSEN IMCON_RSEN IMC COMSEC' },
      { atomicEnergyMarkings: 'TFNI' }) + '<ism:Notice/><ism:Notice ism:noticeProseID="x"><ism:NoticeText/></ism:Notice>'),
  foreignSources: resource({ declassException: 'NATO NATO-AEA', cuiControlledBy: 'X', nonICmarkings: 'SBU',
    SARIdentifier: 'SAR-DOD:ALPHA SAR-DOD:BETA SAR-DOD:G-AMMA' }, parts({ classification: 'TS' })),
  legacy: resource({ classification: 'U', compliesWith: 'USGov' }, parts({ disseminationControls: 'FOUO' },
    { disseminationControls: 'WAIVED' }, { nonICmarkings: 'SBU' })),
  control: resource({ compliesWith: 'USIC', ownerProducer: 'USA', cuiControlledBy: 'X', cuiDecontrolEvent: 'X' },
    parts({ compliesWith: 'USA-CUI' })),
  restricted: resource(releases, subset),
  compilation: resource({ ...releases, compilationReason: 'X' }, subset),
  lexical: resource({ createDate: undefined }, parts(lengthLimits, invalidTypes, { declassDate: 'bad', noticeDate: 'bad', createDate: 'bad' },
    { hasApproximateMarkings: 'bad', noAggregation: 'bad', externalNotice: 'bad', joint: 'bad' }) +
    '<ism:Unknown ism:unknown=" " arh:unknown=" "/><ntk:Access><ntk:AccessProfile>' +
    '<ntk:AccessPolicy>urn:us:gov:ic:aces:ntk:nd</ntk:AccessPolicy></ntk:AccessProfile></ntk:Access>'),
  booleans: '<arh:Security ' + ns + ' ism:resourceElement="bad"/>',
  banner: resource({ SARIdentifier: 'SAR-DOD:TEST', atomicEnergyMarkings: 'FRD', classification: 'U', compliesWith: 'USGov' },
    parts({ disseminationControls: 'FOUO', atomicEnergyMarkings: 'FRD-SG-1' })),
  display: resource({ displayOnlyTo: 'GBR' }, parts({ displayOnlyTo: 'CAN' })),
  displayCompilation: resource({ displayOnlyTo: 'GBR', compilationReason: 'X' }, parts({ displayOnlyTo: 'CAN' })),
  excluded: '<arh:Security ' + ns + ' ism:excludeFromRollup="bad"/>',
  taxonomy: resource({ ownerProducer: 'TEST', releasableTo: 'CAN', classification: 'U' }),
  oldCodes: resource(deprecated),
  newCodes: resource({ ...deprecated, createDate: '2001-01-01' }),
  aligned: resource({ ...rollup, classification: 'U' }, matchingProfiles() +
    parts({ ...rollup, classification: 'TS', pocType: 'DoD-Dist-B' },
      { ownerProducer: 'FGI', FGIsourceProtected: 'FGI' }, { SCIcontrols: 'SI', disseminationControls: 'OC-USGOV' },
      { noAggregation: false, compilationReason: 'X' }, { secondBannerLine: 'HVCO', handleViaChannels: 'X' },
      { exemptFrom: 'IC_710_MANDATORY_FDR', nonUSControls: 'NATO-ATOMAL', pocType: 'ICD-710' }) +
    '<ism:Notice ism:noticeType="RD"><ism:NoticeText>Example</ism:NoticeText></ism:Notice>' +
    '<ism:NoticeExternal ism:noticeProseID="X"/>'),
  matching: resource({ ...rollup, classification: 'TS', ownerProducer: 'USA', classifiedBy: 'X',
    classificationReason: 'X', declassException: 'NATO-AEA' }, parts({ ...rollup, classification: 'TS' },
    { FGIsourceOpen: 'NATO', ownerProducer: 'NATO USA', highWaterNATO: 'NATO-TS', classification: 'TS' })),
  inherited: resource({ classification: 'C', declassEvent: 'X', atomicEnergyMarkings: 'FRD', nonICmarkings: 'XD' },
    parts({ classification: 'C', atomicEnergyMarkings: 'FRD', nonICmarkings: 'XD', noticeType: 'FRD' }) + matchingProfiles()),
  protected: resource({ classification: 'U', nonICmarkings: 'SBU-NF LES-NF', atomicEnergyMarkings: 'TFNI' },
    parts({ nonICmarkings: 'SBU-NF LES-NF', noticeType: 'LES-NF', atomicEnergyMarkings: 'TFNI' })),
  controlled: resource({ classification: 'U', nonICmarkings: 'SBU', disseminationControls: 'RELIDO' },
    parts({ classification: 'U', nonICmarkings: 'SBU' })),
  legacyMatched: resource({ classification: 'U', compliesWith: 'USGov', disseminationControls: 'FOUO' },
    parts({ disseminationControls: 'FOUO', classification: 'U' })),
  only: resource({ compliesWith: 'USA-CUI-ONLY' }, '<arh:Security ism:resourceElement="true"/>'),
  treaty: resource({ declassException: 'NATO' }, parts({ ownerProducer: 'NATO', classification: 'S' })),
  declassification: resource({ compliesWith: 'USGov USA-CUI', disseminationControls: 'DL_ONLY', declassDate: '2040-01-01' },
    parts({ classification: 'S' }, { SARIdentifier: 'TEST', excludeFromRollup: true }) + matchingProfiles()),
  profiles: resource({}, ntkCases()),
  attributes: resource({}, parts(...single, ...Object.keys(details).map(k => ({ [k]: details[k] })), ...classifications)),
  combined: resource({}, parts(...classifications.map(c => ({ ...broad, ...c })), invalid, { ...invalid, ...details })),
  resource: resource({ ...broad, classification: 'U' }, parts({ classification: 'TS' })),
  mixed: resource({ ...invalid, classification: 'C', ownerProducer: 'USA' }, parts({ ...broad, classification: 'TS' })),
  unrestricted: resource({ classification: 'U', noticeType: 'DoD-Dist-A' }, parts({ ...broad, classification: 'TS' })),
  minimal: resource({ classification: 'U' }, parts({ disseminationControls: 'FOUO' })),
  foreign: resource({ ownerProducer: 'GBR', classification: 'TS' }, parts({ ownerProducer: 'USA', classification: 'U' })),
  noProfile: resource({ compliesWith: undefined, classification: 'X' }, parts(broad, invalid)),
  empty: resource({ resourceElement: undefined, compliesWith: undefined, classification: undefined }),
};
