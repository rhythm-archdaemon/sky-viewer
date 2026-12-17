import type { Object3D } from 'three';
import type { AppState } from '../state/store';

/** Plugin-style layer contract. Layers attach to the engine without changing it. */
export interface Layer {
  id: string;
  /** Which frame the layer's object lives in. */
  frame: 'celestial' | 'observer';
  object: Object3D;
  update?(state: AppState): void;
  dispose(): void;
}
