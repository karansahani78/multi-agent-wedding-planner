package com.agent.multi_agent_wedding_planner.model;

public record WeddingRequirements(
        String location,
        String date,
        Double budget,
        String currency,
        Integer guestCount,
        String weddingStyle,
        String foodPreference,
        String additionalRequirements

) {
}
