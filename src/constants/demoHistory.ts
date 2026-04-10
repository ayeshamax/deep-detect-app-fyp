import type { DetectionResult } from '../types';

const DEMO_SEED_KEY = '@deepdetect_demo_seeded_v1';

/** Remote thumbnails for demo rows (network required for preview). */
const IMG = (seed: string) => `https://picsum.photos/seed/${seed}/400/280`;

export function buildDemoHistoryEntries(userId: string): DetectionResult[] {
  const now = Date.now();
  return [
    {
      id: 'demo-wire-still-001',
      filename: 'agency_wire_frame_042.jpg',
      fileType: 'image',
      fileUri: IMG('dd1'),
      prediction: 'real',
      confidence: 0.91,
      classProbabilities: { real: 0.91, fake: 0.09 },
      timestamp: new Date(now - 1000 * 60 * 45),
      userId,
    },
    {
      id: 'demo-social-grab-002',
      filename: 'social_clip_thumbnail.png',
      fileType: 'image',
      fileUri: IMG('dd2'),
      prediction: 'fake',
      confidence: 0.78,
      classProbabilities: { real: 0.22, fake: 0.78 },
      timestamp: new Date(now - 1000 * 60 * 60 * 5),
      userId,
    },
    {
      id: 'demo-field-003',
      filename: 'field_interview_broll.mp4',
      fileType: 'video',
      fileUri: 'https://example.com/placeholder-video',
      prediction: 'real',
      confidence: 0.84,
      classProbabilities: { real: 0.84, fake: 0.16 },
      timestamp: new Date(now - 1000 * 60 * 60 * 26),
      userId,
    },
    {
      id: 'demo-screenshot-004',
      filename: 'screenshot_claim_viral.jpg',
      fileType: 'image',
      fileUri: IMG('dd4'),
      prediction: 'fake',
      confidence: 0.72,
      classProbabilities: { real: 0.28, fake: 0.72 },
      timestamp: new Date(now - 1000 * 60 * 60 * 50),
      userId,
    },
  ];
}

export { DEMO_SEED_KEY };
