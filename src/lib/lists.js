// Page-side loader: the same vendored files the tests read with fs, bundled with Vite ?raw.
import { buildLists } from './engine/lists.js';
import gateways from '../../vendor/lists/gateways.txt?raw';
import shorteners from '../../vendor/lists/shorteners.txt?raw';
import placeholders from '../../vendor/lists/placeholders.txt?raw';
import aliases from '../../vendor/lists/aliases.txt?raw';
import sourceCategories from '../../vendor/google/source-categories.csv?raw';
import example from '../../tests/fixtures/preflight-20.csv?raw';

export const lists = buildLists({ gateways, shorteners, placeholders, aliases, sourceCategories });
export const EXAMPLE_PASTE = example;
// tests/expectations/fixture.json answers.
export const EXAMPLE_ANSWERS = { ownDomains: 'shop.example.com', autoTagging: 'on', gateways: ['paypal.com'], otherGateways: '', exclusions: 'stripe.com' };
