export const sources = {
  "iam": {
    "title": "AWS: IAM security practices",
    "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html"
  },
  "policiesEval": {
    "title": "AWS: IAM policy evaluation",
    "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html"
  },
  "organizations": {
    "title": "AWS: Organizations service control policies",
    "url": "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html"
  },
  "sg": {
    "title": "AWS: VPC security groups",
    "url": "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_SecurityGroups.html"
  },
  "nacl": {
    "title": "AWS: Network ACLs",
    "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html"
  },
  "nat": {
    "title": "AWS: NAT gateways",
    "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html"
  },
  "endpoints": {
    "title": "AWS: Gateway endpoints",
    "url": "https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html"
  },
  "kms": {
    "title": "AWS: KMS overview",
    "url": "https://docs.aws.amazon.com/kms/latest/developerguide/overview.html"
  },
  "secrets": {
    "title": "AWS: Secrets Manager overview",
    "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html"
  },
  "s3security": {
    "title": "AWS: S3 security practices",
    "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html"
  },
  "waf": {
    "title": "AWS: AWS WAF",
    "url": "https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html"
  },
  "dr": {
    "title": "AWS: Disaster recovery strategies",
    "url": "https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html"
  },
  "sqs": {
    "title": "AWS: SQS standard queues",
    "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html"
  },
  "visibility": {
    "title": "AWS: SQS visibility timeout",
    "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"
  },
  "sns": {
    "title": "AWS: SNS documentation",
    "url": "https://docs.aws.amazon.com/sns/latest/dg/welcome.html"
  },
  "step": {
    "title": "AWS: Step Functions",
    "url": "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html"
  },
  "elb": {
    "title": "AWS: Elastic Load Balancing",
    "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html"
  },
  "asg": {
    "title": "AWS: EC2 Auto Scaling",
    "url": "https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html"
  },
  "rds": {
    "title": "AWS: RDS Multi-AZ",
    "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html"
  },
  "replicas": {
    "title": "AWS: RDS read replicas",
    "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html"
  },
  "route53": {
    "title": "AWS: Route 53 routing",
    "url": "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html"
  },
  "s3classes": {
    "title": "AWS: S3 storage classes",
    "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html"
  },
  "s3perf": {
    "title": "AWS: S3 performance",
    "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html"
  },
  "ebs": {
    "title": "AWS: EBS volume types",
    "url": "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volume-types.html"
  },
  "efs": {
    "title": "AWS: EFS overview",
    "url": "https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html"
  },
  "fsx": {
    "title": "AWS: FSx for Windows",
    "url": "https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html"
  },
  "lustre": {
    "title": "AWS: FSx for Lustre",
    "url": "https://docs.aws.amazon.com/fsx/latest/LustreGuide/what-is.html"
  },
  "lambda": {
    "title": "AWS: Lambda concurrency",
    "url": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html"
  },
  "ecs": {
    "title": "AWS: ECS overview",
    "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html"
  },
  "aurora": {
    "title": "AWS: Aurora overview",
    "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.html"
  },
  "ddb": {
    "title": "AWS: DynamoDB partition keys",
    "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html"
  },
  "consistency": {
    "title": "AWS: DynamoDB read consistency",
    "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html"
  },
  "cache": {
    "title": "AWS: ElastiCache overview",
    "url": "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html"
  },
  "cloudfront": {
    "title": "AWS: CloudFront overview",
    "url": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html"
  },
  "accelerator": {
    "title": "AWS: Global Accelerator",
    "url": "https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html"
  },
  "dx": {
    "title": "AWS: Direct Connect",
    "url": "https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html"
  },
  "vpn": {
    "title": "AWS: Site-to-Site VPN",
    "url": "https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html"
  },
  "kinesis": {
    "title": "AWS: Kinesis Data Streams",
    "url": "https://docs.aws.amazon.com/streams/latest/dev/introduction.html"
  },
  "firehose": {
    "title": "AWS: Amazon Data Firehose",
    "url": "https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html"
  },
  "athena": {
    "title": "AWS: Athena",
    "url": "https://docs.aws.amazon.com/athena/latest/ug/what-is.html"
  },
  "glue": {
    "title": "AWS: AWS Glue",
    "url": "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html"
  },
  "dms": {
    "title": "AWS: DMS",
    "url": "https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html"
  },
  "datasync": {
    "title": "AWS: DataSync",
    "url": "https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html"
  },
  "gateway": {
    "title": "AWS: Storage Gateway",
    "url": "https://docs.aws.amazon.com/storagegateway/latest/vgw/WhatIsStorageGateway.html"
  },
  "savings": {
    "title": "AWS: Savings Plans",
    "url": "https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html"
  },
  "spot": {
    "title": "AWS: EC2 Spot",
    "url": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-spot-instances.html"
  },
  "budgets": {
    "title": "AWS: AWS Budgets",
    "url": "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html"
  },
  "tags": {
    "title": "AWS: Cost allocation tags",
    "url": "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html"
  },
  "objectlock": {
    "title": "AWS: S3 Object Lock",
    "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html"
  },
  "cloudtrail": {
    "title": "AWS: CloudTrail",
    "url": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html"
  },
  "config": {
    "title": "AWS: AWS Config",
    "url": "https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html"
  },
  "cloudwatch": {
    "title": "AWS: CloudWatch",
    "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html"
  },
  "backup": {
    "title": "AWS: AWS Backup",
    "url": "https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html"
  },
  "well": {
    "title": "AWS: Well-Architected pillars",
    "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html"
  },
  "exam": {
    "title": "AWS: Solutions Architect Associate certification",
    "url": "https://aws.amazon.com/certification/certified-solutions-architect-associate/"
  },
  "guide": {
    "title": "AWS: SAA-C03 exam guide",
    "url": "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html"
  },
  "d1": {
    "title": "AWS: domain 1 objectives",
    "url": "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03-domain1.html"
  },
  "d2": {
    "title": "AWS: domain 2 objectives",
    "url": "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03-domain2.html"
  },
  "d3": {
    "title": "AWS: domain 3 objectives",
    "url": "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03-domain3.html"
  },
  "d4": {
    "title": "AWS: domain 4 objectives",
    "url": "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03-domain4.html"
  },
  "skill": {
    "title": "AWS Skill Builder: SAA-C03 exam preparation",
    "url": "https://skillbuilder.aws/category/exam-prep/solutions-architect-associate-SAA-C03"
  },
  "pdf": {
    "title": "AWS: public Solutions Architect Associate sample questions",
    "url": "https://d1.awsstatic.com/training-and-certification/docs-sa-assoc/AWS-Certified-Solutions-Architect-Associate_Sample-Questions_C03.pdf"
  },
  "video": {
    "title": "Andrew Brown / freeCodeCamp: SAA-C03 full course (2024)",
    "url": "https://www.youtube.com/watch?v=c3Cn4xYfxJY"
  },
  "td": {
    "title": "Tutorials Dojo: free SAA sampler",
    "url": "https://portal.tutorialsdojo.com/courses/free-aws-certified-solutions-architect-associate-practice-exams-sampler/"
  },
  "tdp": {
    "title": "Tutorials Dojo: SAA-C03 practice exams",
    "url": "https://portal.tutorialsdojo.com/product/aws-certified-solutions-architect-associate-practice-exams/"
  },
  "course": {
    "title": "Stephane Maarek: SAA-C03 course",
    "url": "https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/"
  },
  "cantrill": {
    "title": "Adrian Cantrill: SAA-C03 course",
    "url": "https://learn.cantrill.io/p/aws-certified-solutions-architect-associate-saa-c031"
  },
  "cantrilllabs": {
    "title": "Adrian Cantrill: public SAA-C03 labs",
    "url": "https://github.com/acantril/aws-sa-associate-saac03"
  },
  "exampro": {
    "title": "ExamPro: Solutions Architect Associate",
    "url": "https://www.exampro.co/aws-exam-solutions-architect-associate"
  },
  "whiz": {
    "title": "Whizlabs: Solutions Architect Associate",
    "url": "https://www.whizlabs.com/aws-solutions-architect-associate/"
  },
  "dct": {
    "title": "Digital Cloud Training: public SAA practice",
    "url": "https://digitalcloud.training/aws-solutions-architect-free-practice-questions/"
  },
  "policies": {
    "title": "AWS: before testing and accommodations",
    "url": "https://aws.amazon.com/certification/policies/before-testing/"
  },
  "after": {
    "title": "AWS: results and retakes",
    "url": "https://aws.amazon.com/certification/policies/after-testing/"
  },
  "agreement": {
    "title": "AWS Certification Program Agreement",
    "url": "https://aws.amazon.com/certification/certification-agreement/"
  },
  "free": {
    "title": "AWS: current Free Tier terms",
    "url": "https://aws.amazon.com/free/"
  },
  "scope": {
    "title": "AWS: SAA-C03 in-scope services",
    "url": "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-in-scope-services.html"
  },
  "cloudcert": {
    "title": "CloudCertPrep: community practice",
    "url": "https://www.cloudcertprep.io/"
  },
  "certsafari": {
    "title": "CertSafari: SAA-C03 question bank",
    "url": "https://www.certsafari.com/aws/solutions-architect-associate"
  },
  "communityguide": {
    "title": "Community SAA-C03 study guide: practice questions",
    "url": "https://github.com/ChathurangaVKD/AWS-Certified-Solutions-Architect-Associate-SAA-C03"
  },
  "proxy": {"title":"AWS: RDS Proxy connection pooling","url":"https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html"},
  "globaltables": {"title":"AWS: DynamoDB global table consistency modes","url":"https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/V2globaltables_HowItWorks.html"},
  "shutdown": {"title":"AWS: services in full shutdown","url":"https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html"},
  "snow": {"title":"AWS: Snowball Edge availability history","url":"https://docs.aws.amazon.com/snowball/latest/developer-guide/doc-history.html"},
  "appsync": {"title":"AWS: AppSync GraphQL APIs","url":"https://docs.aws.amazon.com/appsync/latest/devguide/what-is-appsync.html"},
  "appflow": {"title":"AWS: AppFlow data transfer","url":"https://docs.aws.amazon.com/appflow/latest/userguide/what-is-appflow.html"},
  "batch": {"title":"AWS: Batch jobs and compute","url":"https://docs.aws.amazon.com/batch/latest/userguide/what-is-batch.html"},
  "opensearch": {"title":"AWS: OpenSearch Service","url":"https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html"},
  "msk": {"title":"AWS: managed Apache Kafka","url":"https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html"},
  "transfer": {"title":"AWS: Transfer Family","url":"https://docs.aws.amazon.com/transfer/latest/userguide/what-is-aws-transfer-family.html"},
  "mq": {"title":"AWS: Amazon MQ","url":"https://docs.aws.amazon.com/amazon-mq/latest/developer-guide/"},
  "guardduty": {"title":"AWS: GuardDuty","url":"https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html"},
  "macie": {"title":"AWS: Macie","url":"https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html"},
  "inspector": {"title":"AWS: Inspector","url":"https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html"},
  "dax": {"title":"AWS: DAX consistency","url":"https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.consistency.html"},
  "resolver": {"title":"AWS: Resolver endpoint design","url":"https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resolver-choose-vpc.html"},
  "tgw": {"title":"AWS: Transit Gateway routing","url":"https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html"},
  "cloudsource": {
    "title": "CloudCertPrep: source and license",
    "url": "https://github.com/nastaso/cloudcertprep"
  }
} as const;
export type SourceKey = keyof typeof sources;
