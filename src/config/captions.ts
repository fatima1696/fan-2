import { buildCues } from '../lib/captions';
import { RAW_CUES } from './script';
import { DURATION_S, FPS } from './video';

export const CUES = buildCues(RAW_CUES, FPS, DURATION_S);
