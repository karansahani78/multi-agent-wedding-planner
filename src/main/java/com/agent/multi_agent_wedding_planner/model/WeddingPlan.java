package com.agent.multi_agent_wedding_planner.model;

public record WeddingPlan(
        // Structured requirements extracted from the user
        WeddingRequirements requirements,

        // Information discovered during the webSearch
        String research,

        // Final AI generated wedding recommendations
        String recommendations

) {
}
