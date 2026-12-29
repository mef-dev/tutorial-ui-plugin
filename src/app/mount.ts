import { definePluginMount } from '@natec/mef-dev-platform-connector/mount';
import requirements from './plugin-host.json';

export const mount = definePluginMount(requirements, () => import('./mount-body'));
