export function clamp01(x){ return Math.max(0, Math.min(1, x)); }

export function scoreChecks({ abaChecksumOk, edgeDensity=0, ocrText='' }){
  const f = {
    routingMismatch: abaChecksumOk ? 0.1 : 0.8,
    micrAnomaly: /[IL1]{3,}|[^0-9\s]{2,}/.test(ocrText) ? 0.6 : 0.2,
    signatureBreaks: clamp01(edgeDensity),
    payeeOverwrite: /payee|to the order of.*(over|strike|alter)/i.test(ocrText) ? 0.6 : 0.2,
    dateTamper: /(202[0-9]).*(202[0-9]).*rewrite|alter/i.test(ocrText) ? 0.5 : 0.2,
    amountMismatch: /(amount|dollar).*mismatch|corrected/i.test(ocrText) ? 0.7 : 0.2,
  };
  const w = { routingMismatch:0.22, micrAnomaly:0.18, signatureBreaks:0.20, payeeOverwrite:0.14, dateTamper:0.12, amountMismatch:0.14 };
  const composite = Object.keys(w).reduce((s,k)=> s + w[k]*f[k], 0);
  const score = Math.round(100*composite);
  const components = Object.keys(w).map(k => ({ label: labelMap[k], value: Math.round(100*w[k]*f[k]) }));
  const flags = buildFlags([ ['routingMismatch', f.routingMismatch], ['micrAnomaly', f.micrAnomaly], ['signatureBreaks', f.signatureBreaks], ['payeeOverwrite', f.payeeOverwrite], ['dateTamper', f.dateTamper], ['amountMismatch', f.amountMismatch] ]);
  return { score, components, flags };
}

export function scoreEmail({ text='' }){
  const urgency = /(immediately|urgent|final notice|suspend|48 hours|enforcement)/i.test(text) ? 0.8 : 0.2;
  const linkCount = (text.match(/https?:\/\//gi) || []).length;
  const links = clamp01(linkCount/3);
  const credentialAsk = /(password|passcode|otp|verification code|ssn|bank)/i.test(text) ? 0.7 : 0.2;
  const threatLang = /(prosecute|suspend.*license|credit score.*affected|fine)/i.test(text) ? 0.7 : 0.2;
  const spoofSignals = /(txdmv|irs|apple|amazon|paypal).*@[a-z0-9.-]+/i.test(text) ? 0.5 : 0.2;

  const w = { urgency:0.28, links:0.18, credentialAsk:0.22, threatLang:0.20, spoofSignals:0.12 };
  const f = { urgency, links, credentialAsk, threatLang, spoofSignals };
  const composite = Object.keys(w).reduce((s,k)=> s + w[k]*f[k], 0);
  const score = Math.round(100 * composite);

  const components = [
    { label:'Urgency/Pressure', value: Math.round(100*w.urgency*f.urgency) },
    { label:'Link Density', value: Math.round(100*w.links*f.links) },
    { label:'Sensitive Requests', value: Math.round(100*w.credentialAsk*f.credentialAsk) },
    { label:'Threatening Language', value: Math.round(100*w.threatLang*f.threatLang) },
    { label:'Spoofing Signals', value: Math.round(100*w.spoofSignals*f.spoofSignals) },
  ];
  const flags = buildFlags([ ['urgency', f.urgency], ['links', f.links], ['credentialAsk', f.credentialAsk], ['threatLang', f.threatLang], ['spoofSignals', f.spoofSignals] ]);
  return { score, components, flags };
}

export function scoreWallets({ addresses=[], networks=[] }){
  const addrCount = addresses.filter(Boolean).length;
  const multiAddr = clamp01((addrCount-1)/4);
  const exoticNets = networks.filter(n => ['Tron','Chainlink','Binance'].includes(n)).length;
  const exoticRisk = clamp01(exoticNets/3);
  const btcEth = networks.some(n=>['Bitcoin','Ethereum'].includes(n)) ? 0.4 : 0.2;
  const lowTraceNets = networks.filter(n=>['Tron','Binance','Polygon'].includes(n)).length;
  const traceability = clamp01(lowTraceNets/3);
  const formatErrors = addresses.some(a => a.length<26) ? 0.4 : 0.1;

  const w = { multiAddr:0.25, exoticRisk:0.22, btcEth:0.12, traceability:0.26, formatErrors:0.15 };
  const f = { multiAddr, exoticRisk, btcEth, traceability, formatErrors };
  const composite = Object.keys(w).reduce((s,k)=> s + w[k]*f[k], 0);
  const score = Math.round(100 * composite);

  const components = [
    { label:'Multiple Addresses', value: Math.round(100*w.multiAddr*f.multiAddr) },
    { label:'Higher-Risk Networks', value: Math.round(100*w.exoticRisk*f.exoticRisk) },
    { label:'BTC/ETH Baseline', value: Math.round(100*w.btcEth*f.btcEth) },
    { label:'Traceability Difficulty', value: Math.round(100*w.traceability*f.traceability) },
    { label:'Format Irregularities', value: Math.round(100*w.formatErrors*f.formatErrors) },
  ];
  const flags = buildFlags([ ['multiAddr', f.multiAddr], ['exoticRisk', f.exoticRisk], ['traceability', f.traceability], ['formatErrors', f.formatErrors] ]);
  return { score, components, flags };
}

const labelMap = {
  routingMismatch: 'Routing # mismatch',
  micrAnomaly: 'MICR font anomaly',
  signatureBreaks: 'Signature stroke breaks',
  payeeOverwrite: 'Payee overwrite',
  dateTamper: 'Date tampering',
  amountMismatch: 'Amount mismatch',
};

function buildFlags(entries){
  return entries
    .sort((a,b)=> b[1]-a[1])
    .map(([name,val]) => ({
      level: val >= 0.66 ? 'high' : val >= 0.33 ? 'medium' : 'low',
      text: prettyName(name)
    }));
}

function prettyName(key){
  const m = {
    urgency:'Urgency/pressure tactics',
    links:'High link density',
    credentialAsk:'Sensitive credential request',
    threatLang:'Threatening language',
    spoofSignals:'Possible spoofing signals',

    multiAddr:'Multiple wallet addresses',
    exoticRisk:'Higher-risk networks selected',
    traceability:'Reduced traceability networks',
    formatErrors:'Address format irregularities',

    routingMismatch: 'Routing number mismatch/invalid',
    micrAnomaly: 'MICR/character anomalies',
    signatureBreaks: 'Signature stroke irregularities',
    payeeOverwrite: 'Possible payee overwrite',
    dateTamper: 'Date appears altered',
    amountMismatch: 'Amount inconsistency'
  };
  return m[key] || key;
}
