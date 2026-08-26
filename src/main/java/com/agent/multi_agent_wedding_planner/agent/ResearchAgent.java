package com.agent.multi_agent_wedding_planner.agent;

import com.agent.multi_agent_wedding_planner.model.WeddingRequirements;
import com.agent.multi_agent_wedding_planner.tool.WebSearchTool;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Component;

@Component
public class ResearchAgent {

    private final ChatClient chatClient;
    private final WebSearchTool webSearchTool;

    public ResearchAgent(ChatClient chatClient, WebSearchTool webSearchTool){
        this.chatClient = chatClient;
        this.webSearchTool = webSearchTool;
    }

    public String research(WeddingRequirements requirements){
        // Give the research agent the structured wedding requirements

        String prompt = """
                Research the wedding market for the following wedding:
                
                                Location: %s
                                Date: %s
                                Budget: %s %s
                                Guests: %s
                                Wedding style: %s
                                Food preference: %s
                                Additional requirements: %s
                
                                Research:
                
                                1. Suitable wedding venues.
                                2. Approximate venue prices.
                                3. Catering options and prices.
                                4. Photography and videography.
                                5. Decoration.
                                6. Other important wedding services.
                                7. Current local wedding trends.
                
                                Focus on the requested location.
                
                                Clearly distinguish between:
                                - verified information
                                - estimated prices
                                - recommendations
                
                             Do not invent businesses or prices.
                """.formatted(
                value(requirements.location()),
                value(requirements.date()),
                value(requirements.budget()),
                value(requirements.currency()),
                value(requirements.guestCount()),
                value(requirements.weddingStyle()),
                value(requirements.foodPreference()),
                value(requirements.additionalRequirements())
        );
        // Give the research agent access to the web search tool

        return chatClient
                .prompt()
                .system("""
                      You are the Research Agent.

                        You research current wedding market information.

                        When current external information is required,
                        use the available web search tool.

                        Do not make up businesses, prices or facts.
                      """)
                .user(prompt)
                .tools(webSearchTool)
                .call()
                .content();

    }
    // Convert missing values into readable text for the LLM

    private String   value(Object value){
        return  value == null
                ? "Not specified"
                : value.toString();
    }
}
