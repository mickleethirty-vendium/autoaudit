import { recordedEvidence } from "@/lib/assessmentPresentation";
export function revealSummary(_preview: unknown, _full: unknown, mot: unknown) {
 const e=recordedEvidence(mot),latest=e.tests[0];
 return {risk: e.complete ? 'recorded' as const : 'limited' as const, evidence:e.complete,title:e.title,context:e.context,
 latestResult:latest?.result || 'Unavailable',latestDate:latest?.date || '',advisories:latest?.defects.filter(d=>['ADVISORY','MINOR'].includes(d.type)).length || 0,
 warnings:e.warnings,sections:[] as {label:string;count?:number;context:string}[],paidContentsAvailable:false};
}
