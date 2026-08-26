package com.agent.multi_agent_wedding_planner.agent;

import com.agent.multi_agent_wedding_planner.model.WeddingRequirements;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Component;

@Component
public class RequirementAgent {

    private final ChatClient chatClient;

    public RequirementAgent(ChatClient chatClient) {
        this.chatClient = chatClient;
    }

    public WeddingRequirements extractRequirements(String userMessage) {

        String systemPrompt = """
                You are the Requirement Agent in a multi-agent
                wedding planning system.

                Your job is to extract wedding requirements from
                the user's message.

                Extract:
                - location
                - date
                - budget
                - currency
                - guest count
                - wedding style
                - food preference
                - additional requirements

                Rules:
                1. Never invent information.
                2. Use null when information is missing.
                3. Convert budgets such as "15 lakh" into numbers.
                   Example: 15 lakh = 1500000.
                4. Preserve the user's actual requirements.
                5. Return ONLY valid JSON.
                6. Do NOT return markdown.
                7. Do NOT return explanations.
                8. Do NOT include ```json or ``` around the response.
                """;

        return chatClient
                .prompt()
                .system(systemPrompt)
                .user(userMessage)
                .call()
                .entity(WeddingRequirements.class);
    }
}