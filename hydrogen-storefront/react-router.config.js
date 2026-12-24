import { preset } from '@shopify/hydrogen-codegen';
import {hydrogenPreset} from '@shopify/hydrogen/react-router-preset';
import { vercelPreset } from '@vercel/react-router/vite';

export default {presets:[vercelPreset()]}
/**
 * React Router 7.9.x Configuration for Hydrogen
 *
 * This configuration uses the official Hydrogen preset to provide optimal
 * React Router settings for Shopify Oxygen deployment. The preset enables
 * validated performance optimizations while ensuring compatibility.
 */
export default {
  presets: [hydrogenPreset()],
};

/** @typedef {import('@react-router/dev/config').Config} Config */
