import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Pin the reviewed source revision: an upstream update must receive a fresh content review.
const revision = '9367b00d9f5b39676f4ec3413304d91a7dccbbfb';
const repo = 'nastaso/cloudcertprep';
const root = fileURLToPath(new URL('../', import.meta.url));
const base = `https://raw.githubusercontent.com/${repo}/${revision}`;
const get = async (file) => {
  const response = await fetch(`${base}/${file}`);
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  return response.text();
};
// Rationales and amendments below are local editorial additions, not upstream claims.
const editorial = {
  'saa-d1-001': { lesson:'encryption', task:'1.3', rationales:[
    'SSE-S3 uses S3-managed keys without customer-managed KMS key policies or KMS request auditing.',
    'SSE-KMS introduces KMS key usage and associated permissions and auditing.',
    'SSE-C requires the caller to supply customer-managed encryption keys for requests.',
    'Client-side encryption requires the client to encrypt data before uploading it.'
  ]},
  'saa-d1-002': { lesson:'encryption', task:'1.3', prompt:'A company needs a dedicated HSM cluster with control over HSM users and cryptographic operations. Which AWS service directly supplies this?', rationales:[
    'KMS provides managed cryptographic key operations; it is not the direct dedicated-cluster administration model requested.',
    'CloudHSM supplies dedicated hardware security modules with customer control over HSM users and cryptographic operations.',
    'Secrets Manager stores and rotates application secrets rather than supplying a dedicated HSM cluster.',
    'Certificate Manager manages certificates rather than a customer-administered dedicated HSM cluster.'
  ], amendment:'Clarified dedicated HSM requirement; removed misleading claim that all KMS configurations use shared infrastructure.'},
  'saa-d1-003': { lesson:'iam', task:'1.1', prompt:'Access to an S3 bucket must be denied to workload principals other than one approved IAM role, even when those other principals have identity-based S3 allows. Which listed mechanism can enforce this with an appropriate explicit deny and aws:PrincipalArn condition?', rationales:[
    'ACLs do not provide the conditional explicit-deny policy logic requested.',
    'A bucket policy can explicitly deny access for principals whose ARN does not match the approved role, with required service exceptions considered.',
    'Object Lock protects retained object versions from deletion and does not select the authorized IAM role.',
    'Versioning preserves object history and does not impose the required principal restriction.'
  ], amendment:'Specified an explicit deny with principal condition; an allow-only bucket policy would not establish exclusive access.'},
  'saa-d1-004': { lesson:'observability', task:'1.2', rationales:[
    'VPC peering connects compatible VPC address spaces; it does not produce flow records.',
    'VPC Flow Logs record supported IP traffic metadata for network interfaces, not packet payloads.',
    'A NAT gateway translates outbound traffic; it is not the flow-recording feature.',
    'An internet gateway supplies an internet routing attachment rather than a flow-log record.'
  ]},
  'saa-d1-005': { lesson:'observability', task:'1.1', prompt:'A company needs an audit record of supported AWS API activity. It will configure management events and relevant data events explicitly. Which service supplies these records?', rationales:[
    'CloudWatch collects metrics and logs but is not the primary AWS API audit-event service.',
    'CloudTrail records supported API activity; coverage depends on supported events and configured event selectors.',
    'Config records resource configurations and evaluates compliance, rather than replacing API audit trails.',
    'GuardDuty detects threats from supported data sources instead of providing the complete requested audit configuration.'
  ], amendment:'Removed an absolute all-API-calls claim; clarified event coverage and explicit data-event configuration.'},
  'saa-d2-001': { lesson:'availability', task:'2.2', prompt:'A stateless web tier must continue serving after an Availability Zone fails. Its database already supports multi-AZ failover. Which web-tier pattern meets this requirement when enough surviving capacity is available?', rationales:[
    'All instances remain exposed to the same AZ failure even when Auto Scaling replaces individual instances.',
    'Distributing the web tier across AZs behind an ALB allows healthy surviving targets to serve requests.',
    'A larger instance in one AZ still shares that AZ failure boundary.',
    'CloudFront alone does not make a dynamic single-AZ origin available during an AZ outage.'
  ], amendment:'Made stateless-tier and surviving-capacity assumptions explicit; an ALB alone cannot guarantee whole-application availability.'},
  'saa-d2-002': { lesson:'databases', task:'2.2', prompt:'For a conventional Amazon RDS DB instance deployment, which feature provides a synchronous standby in another AZ with automatic failover?', rationales:[
    'Ordinary asynchronous DB instance read replicas support read scaling and can be promoted; they are not this synchronous standby configuration.',
    'A Multi-AZ DB instance deployment maintains a synchronous standby for automatic failover.',
    'Aurora Serverless describes compute scaling for Aurora and is not the requested conventional RDS DB instance feature.',
    'RDS Proxy manages connections and does not create the database standby by itself.'
  ], amendment:'Distinguished conventional Multi-AZ DB instance deployments from Aurora and readable Multi-AZ DB clusters.'},
  'saa-d2-003': { lesson:'messaging', task:'2.1', rationales:[
    'SQS buffers durable messages so producers and consumers can scale and operate independently.',
    'RDS stores relational data but is not the managed queue for this decoupling requirement.',
    'EC2 supplies compute; queueing would still need a separate service or implementation.',
    'S3 stores objects but does not directly provide the requested work-queue semantics.'
  ]},
  'saa-d2-004': { lesson:'s3', domain:4, task:'4.1', prompt:'Long-lived archival objects are accessed less than once per quarter. The application can wait for a standard restore, typically within 12 hours, and wants very low storage cost. Which class is the best fit among these options?', rationales:[
    'Standard provides frequent immediate access at a higher storage cost than needed for this archive.',
    'Glacier Instant Retrieval provides millisecond access that this workload does not require.',
    'Glacier Deep Archive fits rarely accessed long-lived data; standard retrieval is typically within 12 hours, not a guaranteed deadline.',
    'One Zone-IA provides immediate access in one AZ rather than the intended long-term archive economics and resilience.'
  ], amendment:'Assigned to cost domain; clarified long-lived data and typical rather than guaranteed restore time.'},
  'saa-d2-005': { lesson:'dynamodb', task:'2.2', rationales:[
    'Streams records recent item changes but is not a replacement for a managed table recovery backup.',
    'PITR supports restore to a new table within the configured recovery window of up to 35 days; deleted-table recovery has documented retention behavior.',
    'DAX is a read cache, not a recoverable historical table backup.',
    'Global tables replicate state and are not a substitute for recovery from accidental destructive changes.'
  ], amendment:'Clarified configured PITR window up to 35 days rather than assuming every table always has 35 days of history.'},
  'saa-d3-001': { lesson:'edge', task:'3.4', rationales:[
    'EC2 can host an origin but does not provide a global managed content cache by itself.',
    'CloudFront caches eligible content at edge locations near users.',
    'Global Accelerator improves network routing to application endpoints but does not cache static objects.',
    'Route 53 routes DNS answers and does not cache the application content itself.'
  ]},
  'saa-d3-002': { lesson:'containers', task:'3.2', prompt:'A team uses ECS orchestration and wants to run containers without provisioning or patching underlying EC2 hosts. Which compute option fits?', rationales:[
    'EC2 instances require the customer to manage the selected host capacity and operating environment.',
    'ECS on EC2 still leaves underlying instance fleet management responsibilities.',
    'Fargate runs containers on managed compute; ECS or EKS orchestration concepts still apply.',
    'Elastic Beanstalk manages application environments, but Fargate is the listed ECS serverless compute option.'
  ], amendment:'Removed the claim that Fargate eliminates all logical cluster or orchestration management.'},
  'saa-d3-003': { lesson:'dynamodb', task:'3.3', prompt:'An application repeatedly reads DynamoDB items and accepts eventually consistent results. Which feature can provide microsecond read latency on cache hits?', rationales:[
    'Streams exposes item changes and is not an item-read cache.',
    'Global tables provide multi-Region data access and replication rather than a microsecond in-memory cache.',
    'DAX provides in-memory acceleration for eligible DynamoDB reads; a hit can avoid the table read.',
    'On-demand capacity handles throughput provisioning but does not add the required in-memory cache.'
  ], amendment:'Specified repeated eventually consistent reads and cache-hit latency instead of promising all reads are accelerated.'},
  'saa-d3-004': { lesson:'analytics', task:'3.5', prompt:'IoT sensor records must be retained for replay and processed by independent streaming consumers. Which service best fits?', rationales:[
    'SQS is a work queue with competing consumers, not the requested independently replayable retained stream.',
    'Kinesis Data Streams supports retained streaming records and independent consumers.',
    'SNS fans out notifications but does not itself provide the requested retained-stream replay model.',
    'Amazon MQ serves broker-compatible messaging; no broker compatibility requirement justifies it here.'
  ], amendment:'Added retained replay and independent consumers to remove ambiguity from generic real-time processing.'},
  'saa-d3-005': { lesson:'storage', task:'3.1', prompt:'Linux EC2 instances in multiple AZs need a managed shared NFS file system with regional resilience. Which option is the best fit?', rationales:[
    'EBS is AZ-scoped block storage; supported Multi-Attach configurations do not turn it into regional shared NFS.',
    'A Regional EFS file system provides managed shared NFS access and multi-AZ storage.',
    'S3 is object storage and does not directly expose the required NFS file-system interface.',
    'Storage Gateway targets hybrid access patterns rather than the simplest regional EC2 shared NFS design.'
  ], amendment:'Specified Regional EFS and NFS; removed the overly broad assertion that EBS can only ever attach to one instance.'},
  'saa-d4-001': { lesson:'cost', task:'4.2', rationales:[
    'On-Demand avoids commitments but does not offer the spare-capacity discount sought here.',
    'Reserved Instances require a commitment and are not the primary interruption-tolerant spare-capacity option.',
    'Spot offers discounted spare capacity for workloads designed to tolerate interruption and changing availability.',
    'Dedicated Hosts target dedicated tenancy and licensing requirements rather than low-cost interruptible capacity.'
  ]},
  'saa-d4-002': { lesson:'cost', task:'4.2', prompt:'Which service presents advisory checks across categories including cost optimization, security, performance, fault tolerance, and service quotas?', rationales:[
    'Budgets tracks costs and usage against thresholds rather than providing this cross-category advisory-check service.',
    'Trusted Advisor organizes AWS environment recommendations across multiple best-practice categories; available checks depend on support access.',
    'Cost Explorer analyzes cost and usage and offers cost recommendations, but is not this cross-category best-practice check service.',
    'Pricing Calculator estimates a proposed configuration rather than inspecting the running environment across these categories.'
  ], amendment:'Changed ambiguous underutilization wording because Cost Explorer also has rightsizing recommendations.'},
  'saa-d4-003': { lesson:'cost', task:'4.2', prompt:'A short-term development environment is used only during business hours, cannot tolerate Spot interruptions, and has no existing compute commitment. Which listed approach most directly avoids paying for idle compute?', rationales:[
    'A new commitment may remain payable during unused hours and after a short project ends.',
    'Stopping On-Demand instances outside working hours avoids running-instance compute charges; storage and other retained resources can still cost money.',
    'Spot interruptions conflict with the explicit workload constraint.',
    'Dedicated Hosts introduce unnecessary dedicated tenancy for the stated requirements.'
  ], amendment:'Added workload and commitment constraints; corrected the claim that only storage charges can remain after stopping instances.'},
  'saa-d4-004': { lesson:'s3', task:'4.1', prompt:'Which S3 feature transitions eligible objects to specified storage classes when configured object-age criteria are met?', rationales:[
    'Versioning preserves object history and does not by itself schedule storage-class transitions.',
    'Lifecycle rules transition or expire eligible objects using configured criteria such as age.',
    'Replication copies objects into other buckets rather than performing age-based transitions in place.',
    'Object Lock enforces version retention and does not perform the requested transitions.'
  ], amendment:'Corrected access-pattern wording: Intelligent-Tiering responds automatically to observed access; lifecycle uses configured criteria.'},
  'saa-d4-005': { lesson:'dynamodb', domain:3, task:'3.3', prompt:'A high-volume application uses predictable key-value access patterns and needs low-latency performance without maintaining relational joins. Which listed requirement most strongly favors DynamoDB?', rationales:[
    'Complex SQL joins favor a relational query engine rather than DynamoDB key-based access.',
    'DynamoDB is designed for single-digit millisecond key-value performance with suitable keys, capacity, and access patterns.',
    'DynamoDB supports transactions, so the existence of multi-item or multi-table ACID needs alone is not the distinguishing reason here.',
    'Relational referential integrity and schema constraints favor a relational database design.'
  ], amendment:'Assigned to performance domain and corrected the misleading implication that DynamoDB does not support transactions.'},
};

const questions = [], files = [], amendments = [];
for (let domain = 1; domain <= 4; domain++) {
  const file = `src/data/saa-c03/domain${domain}.json`;
  const raw = await get(file);
  const data = JSON.parse(raw);
  if (!Array.isArray(data) || data.length !== 5) throw new Error(`Unexpected reviewed bank size: ${file}`);
  files.push({file, sha256:createHash('sha256').update(raw).digest('hex'), count:data.length});
  for (const item of data) {
    const edit = editorial[item.id];
    if (!edit) throw new Error(`Unreviewed upstream question ${item.id}`);
    const keys = Object.keys(item.options);
    const correct = String(item.answer).match(/[A-G]/g).map(key => keys.indexOf(key));
    if (correct.some(index => index < 0) || edit.rationales.length !== keys.length) throw new Error(`Invalid answer/rationales ${item.id}`);
    questions.push({id:`saa-cloud-${item.id.replace('saa-','')}`, domain:edit.domain ?? domain, prompt:edit.prompt ?? item.question,
      options:keys.map(key=>item.options[key]), correct, explanation:correct.map(index=>edit.rationales[index]).join(' '),
      rationales:edit.rationales, lesson:edit.lesson, task:edit.task, kind:correct.length===1?'single':'multiple',
      source:'saa-cloudcertprep', sourceId:item.id, sourceUrl:`https://github.com/${repo}/blob/${revision}/${file}`,
      difficulty:'foundation', shuffleOptions:true});
    if (edit.amendment) amendments.push({sourceId:item.id,change:edit.amendment});
  }
}
const licenseText = await get('LICENSE');
const originals = JSON.parse(await readFile(path.join(root,'src/lib/certification/saa/original-questions.json'),'utf8'));
const notices = {
  checked:'2026-09-23', exam:'SAA-C03',
  practiceNotice:'These are original and community educational practice questions, not official AWS questions, exam dumps, or recalled exam content. Practice percentage scores are not AWS scaled scores.',
  sources:[
    {id:'saa-original',name:'Original · AWS-documented scenarios',count:originals.length,license:'Original practice',
      description:'Original scenarios authored for this app, with per-option explanations and direct AWS documentation references. AWS documentation is cited as factual support; AWS does not author or endorse these questions.',
      domainCounts:Object.fromEntries([1,2,3,4].map(domain=>[domain,originals.filter(q=>q.domain===domain).length])),
      url:'https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html'},
    {id:'saa-cloudcertprep',name:'CloudCertPrep · reviewed SAA starter',repo,revision,url:`https://github.com/${repo}`,license:'MIT',
      copyright:'Copyright (c) 2026 Alex Santonastaso',licenseUrl:'/certification/cloudcertprep-LICENSE.txt',licenseText,
      count:questions.length,files,amendments,
      description:'The upstream SAA bank is a 20-question starter, not the larger AIF bank. Imported from a pinned revision; locally reviewed wording, domain assignments and per-option rationale are documented here.'}
  ],
  officialSamples:{url:'https://d1.awsstatic.com/training-and-certification/docs-sa-assoc/AWS-Certified-Solutions-Architect-Associate_Sample-Questions_C03.pdf',handling:'Linked externally; official questions are not reproduced in this bank.'}
};
await writeFile(path.join(root,'src/lib/certification/saa/imported.json'),JSON.stringify(questions,null,2)+'\n');
await writeFile(path.join(root,'public/certification/saa-source-notices.json'),JSON.stringify(notices,null,2)+'\n');
console.log(`Imported ${questions.length} reviewed SAA starter questions from ${revision}; preserved MIT notice and ${amendments.length} editorial amendments.`);
