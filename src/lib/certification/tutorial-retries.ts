import type { TutorialCheck } from './tutorial';

/** Each alternate is reviewed against one exact assessment, not just its parent lesson. */
export const tutorialRetries: Record<string, TutorialCheck> = {
  'saa-learn-s3-model-transfer': {
    q: 'S3 has accepted a new image, but your app serves an older copy from its own cache. What does this tell you?',
    options: ['S3 must have rejected the write', 'S3 consistency does not automatically refresh a separate cache', 'S3 always returns the previous object on the first read after an overwrite'],
    answer: 1,
    why: 'The app answered from its cache rather than reading the current object from S3. The cache needs its own refresh or expiry behavior; the accepted S3 write does not update every independently stored copy.',
    hint: 'Identify which system supplied the image the user actually saw.',
  },
  'saa-learn-s3-access-practice': {
    q: 'Two customers are logged in. The upload server can write to both customers’ document locations. Before signing a requested upload, what must it check?',
    options: ['Only whether its AWS role can write anywhere in the bucket', 'Only whether the customer is logged in, because the server role covers both locations', 'Whether this customer is allowed to write to the requested location'],
    answer: 2,
    why: 'The server’s AWS permissions can be broader than one customer’s rights. It must enforce the customer’s authorization before signing, otherwise it would use its own permission to approve an unauthorized change.',
    hint: 'An app login identifies the customer; the next decision is which document that customer may change.',
  },
  'saa-learn-s3-access-transfer': {
    q: 'A user uploads a PDF once, then shares the still-valid upload URL with a colleague. Does the first upload automatically prevent the colleague from using it?',
    options: ['Yes, ordinary presigned URLs are consumed on first use', 'No, the signed operation can be repeated while its authorization remains valid', 'Yes, the object key identifies the original person to S3'],
    answer: 1,
    why: 'A normal presigned URL is reusable, and possession can enable the signed operation. A person-looking key is a name, not an identity check. Protect the URL even after one successful upload.',
    hint: 'Distinguish an expiry time from a single-use restriction.',
  },
};
