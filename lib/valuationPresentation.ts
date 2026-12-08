/** Rendering-only containment. Never use the legacy computed benchmark/low/high.
 * Only explicit, dated GBP fields in the retained provider valuation node qualify.
 * Unknown aliases and mixed sectors fail closed; no fetching or payload mutation.
 */
export type RecordedValuation = {
  date: string;
  sectors: { basis: 'retail' | 'private' | 'trade'; point: number | null; range: {low:number;high:number} | null }[];
};
const object = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null;
const amount = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null;
function dateOnly(v: unknown): string | null {
  if(typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(v)) return null;
  if(v.length>10 && !Number.isFinite(Date.parse(v))) return null;
  const day=v.slice(0,10),time=Date.parse(day+'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10)===day ? day : null;
}
export function recordedValuation(value: unknown): RecordedValuation | null {
  const v=object(value),raw=object(v?.raw);
  if(v?.source !== 'ukvd' || !raw) return null;
  const figures=object(raw.ValuationFigures);
  // Avoid assuming the currency/date or selecting between conflicting provenance.
  if(!figures || raw.Currency !== 'GBP' || (figures.Currency !== undefined && figures.Currency !== 'GBP')) return null;
  const date=dateOnly(raw.ValuationDate);
  if(!date || (v?.valuation_date !== undefined && v.valuation_date !== null && dateOnly(v.valuation_date)!==date)) return null;
  const sectors: RecordedValuation['sectors']=[];
  for(const [basis,prefix] of [['retail','Retail'],['private','Private'],['trade','Trade']] as const){
    const point=amount(figures[prefix+'Average']),low=amount(figures[prefix+'Low']),high=amount(figures[prefix+'High']);
    const range=low!==null && high!==null && low<=high ? {low,high}:null;
    if(point!==null && range && (point<range.low || point>range.high)) continue;
    if(point!==null || range) sectors.push({basis,point,range});
  }
  return sectors.length ? {date,sectors}:null;
}
