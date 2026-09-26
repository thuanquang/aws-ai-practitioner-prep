import type { CurriculumPackage } from '../curriculum-types';
import { saaCurriculumUnits } from './curriculum-units';
import placements from './curriculum-placements.json';
import firstSafari from './curriculum-certsafari-reviewed.json';
import tailSafari from './curriculum-certsafari-tail.json';
import tailTeaching from './curriculum-certsafari-tail-teaching.json';
import { augmentSaaCertSafariUnits } from './curriculum-certsafari-teaching';
import { saaOriginalScenarios, saaOriginalPlacements } from './curriculum-originals';
import { buildSaaCoverage } from './curriculum-coverage';
import { splitSaaWorkload } from './curriculum-workload';
import { paceSaaCurriculum } from './curriculum-pacing';

const mergedPlacements=[...new Map([...placements,...firstSafari,...tailSafari,...saaOriginalPlacements].map(row=>[row.id,row])).values()] as CurriculumPackage['placements'];
const reviewedUnits=augmentSaaCertSafariUnits(saaCurriculumUnits).map(unit=>{
  const matching=mergedPlacements.filter(row=>row.primaryDayId===unit.id);
  const paragraphs=(tailTeaching as Record<string,string[]>)[unit.id] ?? (tailTeaching as Record<string,string[]>)[unit.id.replace(/^saa-/,'')] ?? [];
  return {...unit,concepts:[...new Set([...unit.concepts,...matching.flatMap(row=>row.testedConcepts)])],
    tutorial:{...unit.tutorial,sections:[...unit.tutorial.sections,...(paragraphs.length?[{id:'certsafari-tail-decisions',title:'Apply the requirement to the full request path',paragraphs}]:[])],
      sources:[...new Map([...unit.tutorial.sources,...matching.flatMap(row=>row.sources.map(source=>({title:'AWS decision reference',url:source.url})))].map(source=>[source.url,source])).values()]},
  };
});
const split=splitSaaWorkload(reviewedUnits,mergedPlacements);
const finalUnits=split.units.map(unit=>({...unit,concepts:[...new Set([...unit.concepts,...split.placements.filter(row=>row.primaryDayId===unit.id).flatMap(row=>row.testedConcepts)])]}));

/** Every bank ID has an editorial record; pending records are not certified assessments. */
export const saaUnpacedCurriculum: CurriculumPackage = {
  version: 'saa-decisions-2026-09-26',
  units: finalUnits,
  placements: split.placements,
  originals: saaOriginalScenarios,
  coverage: buildSaaCoverage(finalUnits,split.placements),
};

const paced=paceSaaCurriculum(finalUnits,split.placements);
export const saaCurriculum:CurriculumPackage={...saaUnpacedCurriculum,...paced,coverage:buildSaaCoverage(paced.units,paced.placements)};
