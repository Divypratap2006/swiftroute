'use server';
/**
 * @fileOverview A cost estimation AI agent.
 *
 * - estimateCost - A function that handles the cost estimation process.
 * - CostEstimationInput - The input type for the estimateCost function.
 * - CostEstimationOutput - The return type for the estimateCost function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CostEstimationInputSchema = z.object({
  distanceKm: z.number().describe('The distance of the delivery in kilometers.'),
  weightKg: z.number().describe('The weight of the parcel in kilograms.'),
  deliveryMode: z.enum(['Intercity', 'Intracity']).describe('The delivery mode (Intercity or Intracity).'),
});
export type CostEstimationInput = z.infer<typeof CostEstimationInputSchema>;

const CostEstimationOutputSchema = z.object({
  estimatedCost: z.number().describe('The estimated cost of the delivery in currency units.'),
  currency: z.string().describe('The currency of the estimated cost (e.g., USD).'),
});
export type CostEstimationOutput = z.infer<typeof CostEstimationOutputSchema>;

export async function estimateCost(input: CostEstimationInput): Promise<CostEstimationOutput> {
  return estimateCostFlow(input);
}

const prompt = ai.definePrompt({
  name: 'costEstimationPrompt',
  input: {schema: CostEstimationInputSchema},
  output: {schema: CostEstimationOutputSchema},
  prompt: `You are an expert in logistics cost estimation.

  Based on the delivery distance, weight, and mode, estimate the cost of the delivery.

  Delivery Distance (km): {{{distanceKm}}}
  Parcel Weight (kg): {{{weightKg}}}
  Delivery Mode: {{{deliveryMode}}}

  Consider the following factors:
  - Base cost for each delivery mode.
  - Cost per kilometer.
  - Cost per kilogram.
  - Any additional fees or discounts.

  Provide the estimated cost and the currency.

  Ensure that the estimatedCost is a number, and the currency is a valid currency symbol like USD or EUR.

  The result must be in JSON format.
  Example:
  {
    "estimatedCost": 12.50,
    "currency": "USD"
  }`,
});

const estimateCostFlow = ai.defineFlow(
  {
    name: 'estimateCostFlow',
    inputSchema: CostEstimationInputSchema,
    outputSchema: CostEstimationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
