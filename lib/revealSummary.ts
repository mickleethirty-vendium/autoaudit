// Safe projection only. Never return raw paid items, costs or buyer recommendations.
export function revealSummary(preview: any, full: any, mot: any) {
  const tests = Array.isArray(mot?.motTests) ? [...mot.motTests].sort((a,b)=>String(b.completedDate).localeCompare(String(a.completedDate))) : [];
  const latest = tests[0];
  const evidence = Boolean(latest && !mot?._error);
  const rawRisk = String(preview?.summary?.risk_level || preview?.summary?.risk || "").toLowerCase();
  const risk: "limited" | "high" | "moderate" | "low" = !evidence ? "limited" : rawRisk === "high" ? "high" : ["medium","moderate"].includes(rawRisk) ? "moderate" : rawRisk === "low" ? "low" : "limited";
  const defects = Array.isArray(latest?.defects) ? latest.defects : [];
  const warnings: {type:string;text:string}[] = defects.filter((d:any)=>["DANGEROUS","MAJOR","FAIL"].includes(String(d.type).toUpperCase())).map((d:any)=>({type:String(d.type),text:String(d.text || "Recorded defect — inspect the original MOT record.")}));
  const items = Array.isArray(full?.items) ? full.items.filter((x:any)=>x && typeof x === "object") : [];
  const sections: {label:string;count?:number;context:string}[] = [];
  const motItems = items.filter((x:any)=>x.category === "mot_history");
  const maintenance = items.filter((x:any)=>x.category !== "mot_history");
  if(motItems.length) sections.push({label:"MOT-related assessment entries",count:motItems.length,context:"Interpretation of recorded history; historical entries do not prove faults remain unresolved."});
  if(maintenance.length) sections.push({label:"Mechanical and maintenance assessment entries",count:maintenance.length,context:"Potential wear and maintenance allowances, not confirmed mechanical diagnoses."});
  const known = Array.isArray(full?.known_model_issues?.items) ? full.known_model_issues.items : Array.isArray(full?.known_model_issues) ? full.known_model_issues : [];
  if(known.length) sections.push({label:"Model-specific inspection considerations",count:known.length,context:"Potential applicability to this model, not evidence this car has each fault. Counts may overlap other sections."});
  if(items.some((x:any)=>Number.isFinite(x.cost_low)&&Number.isFinite(x.cost_high))) sections.push({label:"Itemised cost assumptions",context:"See the estimates, their basis and limitations in the full assessment."});
  if(full?.negotiation?.tip || full?.negotiation?.script) sections.push({label:"Buyer discussion guidance",context:"A starting point for seller questions and negotiation, not a guaranteed saving."});
  return {risk,evidence,latestResult:evidence?String(latest.testResult || "Unknown"):"Unavailable",latestDate:evidence?String(latest.completedDate || ""):"",advisories:defects.filter((d:any)=>["ADVISORY","MINOR"].includes(String(d.type).toUpperCase())).length,warnings,sections,paidContentsAvailable:Boolean(full && typeof full === "object")};
}
