'use server';

import { estimateCost as estimateCostAI, type CostEstimationInput } from '@/ai/flows/cost-estimation';

export async function getCostEstimation(input: CostEstimationInput) {
    try {
        const result = await estimateCostAI(input);
        return { success: true, data: result };
    } catch (error) {
        console.error("Error getting cost estimation:", error);
        // In a real app, you might want to log this error to a monitoring service
        return { success: false, error: "Failed to estimate cost. Please try again later." };
    }
}
