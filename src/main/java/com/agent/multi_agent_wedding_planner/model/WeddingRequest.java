package com.agent.multi_agent_wedding_planner.model;

import jakarta.validation.constraints.NotBlank;

public record WeddingRequest(
        //The user's complete wedding description
        @NotBlank(message = " wedding description is required")
        String message
) {
}
