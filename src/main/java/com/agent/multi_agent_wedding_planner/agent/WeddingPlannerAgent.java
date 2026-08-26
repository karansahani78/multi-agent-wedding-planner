package com.agent.multi_agent_wedding_planner.agent;

import com.agent.multi_agent_wedding_planner.model.WeddingPlan;
import com.agent.multi_agent_wedding_planner.model.WeddingRequirements;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Component;

@Component
public class WeddingPlannerAgent {

    private final RequirementAgent requirementAgent;
    private final ResearchAgent researchAgent;
    private final ChatClient chatClient;

    public WeddingPlannerAgent(
            RequirementAgent requirementAgent,
            ResearchAgent researchAgent,
            ChatClient chatClient
    ) {
        this.requirementAgent = requirementAgent;
        this.researchAgent = researchAgent;
        this.chatClient = chatClient;
    }

    public WeddingPlan createPlan(
            String userMessage
    ) {

        // Step 1: Extract structured requirements
        WeddingRequirements requirements =
                requirementAgent.extractRequirements(userMessage);

        // Step 2: Research the wedding market
        String research =
                researchAgent.research(requirements);

        // Step 3: Turn the research into a useful wedding plan
        String recommendations =
                generateRecommendations(
                        requirements,
                        research
                );

        // Return the complete wedding plan
        return new WeddingPlan(
                requirements,
                research,
                recommendations
        );
    }

    private String generateRecommendations(
            WeddingRequirements requirements,
            String research
    ) {

        // Ask the LLM to turn research into practical recommendations
        return chatClient
                .prompt()
                .system("""
                        You are the final Wedding Planner Agent.

                        Create a practical wedding plan using the
                        requirements and research provided.

                        Stay within the user's budget.

                        Prioritize the user's requirements.

                        Do not invent specific facts that are not
                        supported by the research.

                        Clearly organize the response into:

                        1. Wedding overview
                        2. Recommended approach
                        3. Budget strategy
                        4. Venue recommendations
                        5. Vendor recommendations
                        6. Important considerations
                        7. Suggested next steps
                        """)
                .user("""
                        WEDDING REQUIREMENTS:

                        %s

                        WEB RESEARCH:

                        %s
                        """.formatted(
                        requirements,
                        research
                ))
                .call()
                .content();
    }
}