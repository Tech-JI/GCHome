import catalog from './catalog/resources.json';
import type { Resource } from '../types/resource';

export const resources = (catalog as Resource[]).filter((r) => r.status !== 'archived');
export const resource = (id: string) => resources.find((r) => r.id === id)!;
export const defaults = [
  'sjtu-canvas',
  'sjtu-my',
  'gc-mydegree',
  'sjtu-mail',
  'sjtu-library',
  'gc-registration',
  'sjtu-sports',
  'jwb-dining',
];
export const benefits = [
  'sjtu-pan',
  'sjtu-software',
  'sjtu-ai',
  'sjtu-hpc',
  'sjtu-compute',
  'sjtu-meeting',
  'sjtu-jcloud',
  'sjtu-library',
];
