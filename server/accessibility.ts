import {z} from 'zod';
export const accessibilitySchema=z.object({vision:z.enum(['standard','low-vision','nonvisual']).default('standard'),dictation:z.boolean().default(false),readAloud:z.boolean().optional()});
