import type { CurriculumUnit } from '../curriculum-types';
import { saaTutorials } from './tutorials';
import type { LessonTutorial } from '../tutorial';
import { saaDecisionDepth } from './curriculum-depth';
import { decisionChecks } from './curriculum-checks';
import { saaTailDepth } from './curriculum-tail-depth';

type Definition = [string, string, number, string[], string[], string[]];
// Sequence reflects prerequisites, not a calendar. These identities survive reordering.
const definitions: Definition[] = [
  ['foundations','Follow a request and identify failure boundaries',2,['cloud-foundations','exam-blueprint','setup-lab'],[],['1.1','2.2']],
  ['identity','Prove who makes a request and evaluate permission',1,['api-auth','iam-policy'],['foundations'],['1.1']],
  ['federation','Grant workforce and cross-account access',1,['iam-federation'],['identity'],['1.1']],
  ['object-model','Store and locate objects, files and blocks',3,['s3-model'],['foundations'],['3.1']],
  ['object-access','Authorize private uploads and downloads',1,['s3-access'],['identity','object-model'],['1.1','1.3']],
  ['object-recovery','Recover versions and enforce retention',2,['s3-recovery'],['object-access'],['1.3','2.2']],
  ['object-tiers','Choose a retrieval deadline and storage policy',4,['s3-tiers'],['object-recovery'],['3.1','4.1']],
  ['object-transfer','Transfer large objects and diagnose throughput',3,['s3-performance'],['object-model'],['3.1','4.1']],
  ['data-keys','Encrypt data and authorize key use',1,['kms-permissions','certificates-identity'],['identity','object-recovery'],['1.3']],
  ['storage-checkpoint','Defend a private, retained and recoverable archive',2,['architecture-capstone'],['object-tiers','object-transfer','data-keys'],['1.3','2.2','4.1']],
  ['packet-routing','Trace addresses, subnets and routes',3,['vpc-routing'],['foundations'],['1.2','3.4']],
  ['packet-filtering','Diagnose stateful and stateless filtering',1,['vpc-filters'],['packet-routing'],['1.2']],
  ['private-services','Choose internet egress or private service access',1,['vpc-endpoints'],['packet-filtering','object-access'],['1.2','3.4','4.4']],
  ['hybrid-connectivity','Connect networks and resolve hybrid names',3,['hybrid-network','hybrid-dns'],['private-services'],['1.2','3.4']],
  ['compute-lifecycle','Choose compute and survive its replacement',3,['ec2-sizing','ec2-state'],['packet-routing','identity'],['3.2']],
  ['block-storage','Provision and recover a server disk',3,['ebs-options'],['compute-lifecycle'],['3.1','4.1']],
  ['shared-files','Share files across Linux, Windows and HPC clients',3,['file-services'],['block-storage'],['3.1']],
  ['load-balancing','Route requests to healthy workers',3,['elb-choice'],['packet-filtering','compute-lifecycle'],['2.1','2.2','3.4']],
  ['fleet-scaling','Scale workers and remove local session state',2,['asg-policy'],['load-balancing','block-storage'],['2.1','2.2','3.2']],
  ['network-checkpoint','Repair a private multi-AZ application',2,['vpc-lab'],['fleet-scaling','shared-files','private-services'],['1.2','2.2']],
  ['dns-routing','Resolve names and plan DNS failover',3,['dns-routing'],['hybrid-connectivity','load-balancing'],['2.2','3.4']],
  ['content-delivery','Deliver private content with controlled freshness',3,['edge-services'],['dns-routing','object-access'],['1.2','3.4','4.4']],
  ['global-access','Choose global routing, caching or upload acceleration',3,['edge-services'],['content-delivery','object-transfer'],['2.2','3.4']],
  ['relational-resilience','Recover relational data and separate read scaling',2,['rds-resilience'],['block-storage','load-balancing'],['1.3','2.2','3.3']],
  ['aurora-connections','Scale relational regions and connection management',3,['aurora-design','rds-proxy'],['relational-resilience'],['2.2','3.3']],
  ['key-value-model','Model DynamoDB keys, reads and capacity',3,['dynamodb-model'],['object-model','identity'],['3.3','4.3']],
  ['key-value-recovery','Extend DynamoDB with history, replicas and cache',2,['dynamodb-behavior','dax-cache'],['key-value-model'],['1.3','2.2','3.3']],
  ['cache-database-fit','Choose caches and specialist data models',3,['cache-patterns','database-fit'],['aurora-connections','key-value-recovery'],['3.3','4.3']],
  ['database-checkpoint','Defend consistency, latency and recovery decisions',3,['architecture-capstone'],['cache-database-fit'],['2.2','3.3','4.3']],
  ['queue-delivery','Absorb work, retry safely and preserve business effects',2,['sqs-delivery','mq-compatibility'],['fleet-scaling'],['2.1','3.2']],
  ['event-fanout','Deliver events to independent consumers',2,['sns-fanout'],['queue-delivery','object-recovery'],['2.1','3.5']],
  ['function-capacity','Run functions with bounded concurrency and retries',3,['lambda-capacity'],['queue-delivery','event-fanout','private-services'],['2.1','3.2','4.2']],
  ['api-authorization','Expose protected APIs and distinguish customer identities',1,['api-frontdoor'],['function-capacity','identity'],['1.1','1.2','2.1']],
  ['workflow-state','Coordinate long operations and compensation',2,['workflow-state'],['function-capacity','queue-delivery'],['2.1']],
  ['container-platform','Separate image, orchestration, compute and identity',3,['container-platform'],['compute-lifecycle','identity','load-balancing'],['2.1','3.2','4.2']],
  ['stream-processing','Partition, replay and deliver streaming records',3,['stream-services','kafka-choice'],['event-fanout','function-capacity'],['2.1','3.5']],
  ['governed-lake','Catalog, transform, authorize and query a data lake',3,['data-catalog'],['object-tiers','data-keys','stream-processing'],['1.3','3.5','4.1']],
  ['analytics-engines','Choose a warehouse, distributed engine or search index',3,['analytics-engines'],['governed-lake'],['3.5']],
  ['hybrid-storage','Move files and retain an on-premises storage interface',3,['data-movement','gateway-patterns'],['shared-files','object-tiers','hybrid-connectivity'],['3.1','3.5']],
  ['migration-cutover','Choose migration strategy and validate cutover',3,['database-migration'],['relational-resilience','hybrid-storage'],['3.5','4.3']],
  ['recovery-targets','Meet measured recovery and data-loss targets',2,['recovery-objectives','backup-recovery'],['aurora-connections','key-value-recovery','hybrid-storage'],['1.3','2.2']],
  ['integration-checkpoint','Trace retries, durable results and recovery',2,['architecture-capstone'],['workflow-state','recovery-targets'],['2.1','2.2']],
  ['operational-evidence','Choose metrics, logs, API records or configuration history',2,['operational-signals','audit-services'],['function-capacity','fleet-scaling'],['2.2']],
  ['application-protection','Prevent exploits, detect threats and rotate secrets',1,['edge-protection','security-detection','secrets-rotation'],['data-keys','api-authorization','operational-evidence'],['1.2','1.3']],
  ['governance','Govern accounts, changes and administrator access',1,['iam-federation','audit-services'],['federation','operational-evidence'],['1.1','2.2']],
  ['compute-cost','Separate usage discounts, capacity and interruption',4,['compute-pricing','rightsizing'],['container-platform','function-capacity'],['4.2']],
  ['data-cost','Calculate storage and database cost from access patterns',4,['cost-storage-data'],['object-tiers','block-storage','key-value-model','aurora-connections'],['4.1','4.3']],
  ['network-billing','Account for network topology and billing evidence',4,['network-cost'],['content-delivery','private-services','hybrid-connectivity'],['4.4']],
  ['managed-applications','Choose managed application services by responsibility',3,['application-services','batch-compute','specialized-services','ml-recognition'],['container-platform','analytics-engines'],['2.1','3.2']],
  ['architecture-capstone','Defend a complete architecture under changed constraints',2,['architecture-capstone'],['application-protection','governance','compute-cost','data-cost','network-billing','managed-applications','integration-checkpoint'],['1.1','1.2','1.3','2.1','2.2','3.1','3.2','3.3','3.4','3.5','4.1','4.2','4.3','4.4']],
];

const checkpointCases:Record<string,Pick<LessonTutorial,'scenario'|'example'>>={
 'storage-checkpoint':{scenario:'Contracts arrive under stable object keys. Auditors need every previous version immediately, seven-year deletion protection, and a copy outside the primary Region. A finance proposal replaces everything with Deep Archive and grants operations unrestricted early deletion. Defend each acceptance or rejection.',example:{title:'Separate the archive’s four promises',steps:[
  'List four independent constraints: identify old contents, retrieve within the deadline, prevent premature deletion, and survive a regional loss. A feature satisfying one does not imply the other three.',
  'Versioning distinguishes historical versions from the current key. A simple deletion creates a delete marker; recovery can remove the marker or request a retained version. Do not treat permitted permanent version deletion as reversible.',
  'Compliance retention prevents early deletion of protected versions for the required term. Governance with a bypass path does not satisfy the stated absolute early-deletion restriction. A legal hold supplies a separate indefinite protection when required.',
  'Keep deadline-sensitive content in an immediately readable class. Configure and validate eligible cross-Region replication, both buckets’ versioning, and permissions including relevant encryption keys. Backfill older objects deliberately rather than assuming a new rule copied history.',
  'Change the retrieval allowance to two days for old contracts. Now evaluate archive restoration time, minimum duration, retrieval volume and restore cost. The cheaper class does not change retention or replication requirements.',
 ],result:'The original finance proposal fails both immediate retrieval and immutable retention. A revised proposal may archive eligible old versions only after the retrieval contract changes.'}},
 'database-checkpoint':{scenario:'An order application must commit inventory changes transactionally. Reports may be one minute old, confirmation reads must show the accepted write, and an accidental update discovered tomorrow must be recoverable. The team proposes one replica for every requirement.',example:{title:'Separate consistency, read capacity and historical recovery',steps:[
  'State the transaction’s invariant, such as preventing an order from selling unavailable stock. Choose an engine and transaction/conditional-write model that enforce it under concurrent requests.',
  'Direct immediate confirmation to the authoritative write/read path or a supported strong read. A stale-tolerant report can use an asynchronous replica or appropriately invalidated cache, but the same path need not satisfy confirmation freshness.',
  'Use Multi-AZ or another appropriate availability design to survive infrastructure failure. Its current copy ordinarily receives the mistaken update too; availability is not historical rollback.',
  'Retain backups and supported point-in-time history. Restore to a separate target, validate the intended state, reconcile acceptable later writes and deliberately switch or repair the application.',
  'Change the workload to known key lookups without joins. Evaluate DynamoDB access patterns, capacity, partition distribution and consistency. Change it back to engine-specific SQL features and explain why a GSI cannot substitute for every relational feature.',
 ],result:'Each promise has a separate mechanism and a test: concurrent correctness, post-write freshness, load isolation, infrastructure failover and historical restoration.'}},
 'integration-checkpoint':{scenario:'A paid document-processing job acknowledges acceptance, queues work, charges a customer, and stores the result. A worker crashes after charging but before acknowledging its message. Later the primary Region fails. Describe exactly which operations may repeat or be lost.',example:{title:'Trace a business operation through two failures',steps:[
  'Identify the first durable acceptance. Do not report the whole business process complete merely because an event target accepted delivery or a queue stored the message.',
  'Assign a durable operation identifier that survives retry and recovery. Coordinate the external payment’s supported idempotency behavior with the recorded operation/result so repeating the job reuses the intended effect.',
  'Delete the queue message only after successful processing. Use appropriate visibility and bounded extensions; route repeated failures for investigation. FIFO producer deduplication alone does not close a consumer crash after an external side effect.',
  'For a regional loss, enumerate documents, accepted backlog, completed results, payment identifiers, encryption permissions, code/configuration and traffic redirection. Replicating only document objects leaves other recovery dependencies unresolved.',
  'Rehearse the complete recovery against explicit RPO and RTO. Reconcile accepted-but-unfinished work, bound replay concurrency, and explain any remaining possible lost or duplicate effect instead of labeling all retries exactly-once.',
 ],result:'A design is defensible when each acknowledgement, retry and recovery copy has a stated boundary and the complete service has a measured recovery procedure.'}},
};

export const saaCurriculumUnits: CurriculumUnit[] = definitions.map(([key,title,domain,lessons,prerequisites,taskIds]) => {
  const core = saaTutorials[lessons[0]];
  const tutorial: LessonTutorial = {
    ...core,
    ...(checkpointCases[key]??{}),
    ...decisionChecks(key),
    sections: [
      {id:'prerequisite-bridge',title:'Before this decision',paragraphs: prerequisites.flatMap(id => saaDecisionDepth[id]?.slice(0,2) ?? [])},
      ...(['storage-checkpoint','database-checkpoint','integration-checkpoint'].includes(key)?[]:lessons.flatMap(lesson => saaTutorials[lesson].sections.map((section,index) => ({...section,id:`${lesson}-section-${index+1}`})))),
      {id:'decision-boundaries',title:'Mechanisms and the closest alternatives',paragraphs:[...(saaDecisionDepth[key] ?? []),...(saaTailDepth[key]??[])]},
    ].filter(section => section.paragraphs.length > 0),
    sources: [...new Map(lessons.flatMap(lesson => saaTutorials[lesson].sources).map(source => [source.url,source])).values()],
  };
  return {
    id:`saa-${key}`,title,objective:title,domain,concepts:[`saa-${key}`],
    prerequisites: prerequisites.map(id=>`saa-${id}`),
    prerequisiteSummary: prerequisites.length ? `This decision builds on: ${prerequisites.map(id=>definitions.find(row=>row[0]===id)?.[1]).join('; ')}. You can browse ahead; prior completion is not assumed.` : 'Starts from the beginning: an application is a program answering requests, and durable state must survive replacement of that program.',
    teachingMinutes: Math.max(30,lessons.length*18),tutorial,taskIds,editorialReviewed:false,
  };
});
