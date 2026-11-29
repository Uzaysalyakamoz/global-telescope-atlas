export interface ProposalCycle {
  id: string;
  facility: string;
  band: string;
  cadenceTr: string;
  cadenceEn: string;
  typicalMonths: string;
  portalUrl: string;
}

export const PROPOSAL_CYCLES: ProposalCycle[] = [
  {
    id: 'prop-tug-dag',
    facility: 'TÜG — TUG & DAG (RTT150, T100, DAG 4m)',
    band: 'Optical / NIR',
    cadenceTr: 'Yılda 2 dönem (A ve B dönemleri)',
    cadenceEn: '2 semesters / year',
    typicalMonths: 'Mar / Sep',
    portalUrl: 'https://trgozlemevleri.gov.tr/',
  },
  {
    id: 'prop-eso',
    facility: 'ESO (VLT, VLTI, VISTA, La Silla)',
    band: 'Optical / IR',
    cadenceTr: 'Yılda 2 dönem (Mart & Eylül)',
    cadenceEn: '2 periods / year (Mar & Sep)',
    typicalMonths: 'Mar / Sep',
    portalUrl: 'https://www.eso.org/sci/observing/phase1.html',
  },
  {
    id: 'prop-alma',
    facility: 'ALMA (Atacama Large Millimeter Array)',
    band: 'Submm / mm',
    cadenceTr: 'Yılda 1 ana çağrı (Nisan)',
    cadenceEn: 'Annual main cycle (April)',
    typicalMonths: 'Apr',
    portalUrl: 'https://almascience.eso.org/proposing',
  },
  {
    id: 'prop-jwst',
    facility: 'James Webb Space Telescope (JWST)',
    band: 'IR (0.6–28.5 µm)',
    cadenceTr: 'Yılda 1 döngü (Ekim)',
    cadenceEn: 'Annual cycle (October)',
    typicalMonths: 'Oct',
    portalUrl: 'https://jwst-docs.stsci.edu/jwst-opportunities-and-policies',
  },
  {
    id: 'prop-hst',
    facility: 'Hubble Space Telescope (HST)',
    band: 'UV / Optical / NIR',
    cadenceTr: 'Yılda 1 döngü (Mart/Nisan)',
    cadenceEn: 'Annual cycle (Mar/Apr)',
    typicalMonths: 'Mar – Apr',
    portalUrl: 'https://hst-docs.stsci.edu/hsp',
  },
  {
    id: 'prop-nrao',
    facility: 'NRAO (VLA, VLBA, GBT)',
    band: 'Radio (cm / mm)',
    cadenceTr: 'Yılda 2 dönem (Şubat & Ağustos)',
    cadenceEn: '2 semesters / year (Feb & Aug)',
    typicalMonths: 'Feb / Aug',
    portalUrl: 'https://science.nrao.edu/observing/call-for-proposals',
  },
  {
    id: 'prop-chandra',
    facility: 'Chandra X-ray Observatory',
    band: 'X-Ray',
    cadenceTr: 'Yılda 1 döngü (Mart)',
    cadenceEn: 'Annual cycle (March)',
    typicalMonths: 'Mar',
    portalUrl: 'https://cxc.harvard.edu/proposer/',
  },
  {
    id: 'prop-gemini',
    facility: 'International Gemini Observatory (N & S)',
    band: 'Optical / IR',
    cadenceTr: 'Yılda 2 dönem + Fast Turnaround (aylık)',
    cadenceEn: '2 semesters / yr + monthly Fast Turnaround',
    typicalMonths: 'Mar / Sep / Monthly',
    portalUrl: 'https://www.gemini.edu/observing/phase-i',
  },
];
