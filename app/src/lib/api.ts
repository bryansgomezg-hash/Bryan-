import { isDemo } from './config';
import { demoApi } from './demo';
import { shopifyApi } from './shopify';
import type { StoreApi } from './types';

export const api: StoreApi = isDemo ? demoApi : shopifyApi;
