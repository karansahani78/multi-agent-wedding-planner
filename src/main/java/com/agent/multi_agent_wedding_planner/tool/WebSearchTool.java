package com.agent.multi_agent_wedding_planner.tool;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
public class WebSearchTool {

    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public WebSearchTool(
            RestClient.Builder restClientBuilder,
            @Value("${spring.ai.openai.api-key}") String apiKey,
            @Value("${spring.ai.openai.chat.options.model}") String model
    ) {

        // Create the HTTP client used to call OpenRouter
        this.restClient = restClientBuilder
                .baseUrl("https://openrouter.ai/api/v1")
                .build();

        this.apiKey = apiKey;
        this.model = model;
    }

    @Tool(
            description = """
                    Search the live web for current wedding information.

                    Use this tool when researching:
                    - wedding venues
                    - venue prices
                    - catering prices
                    - photographers
                    - decorators
                    - wedding services
                    - local wedding trends
                    - other current wedding market information
                    """
    )
    public String searchWeb(
            @ToolParam(
                    description = "Specific information that needs to be researched"
            )
            String query
    ) {

        // Build the OpenRouter request
        Map<String, Object> request = Map.of(
                "model", model,

                "messages", List.of(
                        Map.of(
                                "role", "user",
                                "content", query
                        )
                ),

                // Enable OpenRouter web search
                "tools", List.of(
                        Map.of(
                                "type", "openrouter:web_search"
                        )
                )
        );

        try {

            // Send the request to OpenRouter
            OpenRouterResponse response = restClient
                    .post()
                    .uri("/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("Authorization", "Bearer " + apiKey)
                    .body(request)
                    .retrieve()
                    .body(OpenRouterResponse.class);

            // Check whether a response was returned
            if (response == null ||
                    response.choices() == null ||
                    response.choices().isEmpty()) {

                return "No research result was returned.";
            }

            // Java 17 compatible
            Message message = response
                    .choices()
                    .get(0)
                    .message();

            if (message == null || message.content() == null) {
                return "No research result was returned.";
            }

            return message.content();

        } catch (Exception e) {

            throw new RuntimeException(
                    "Web search failed: " + e.getMessage(),
                    e
            );
        }
    }

    // OpenRouter response
    private record OpenRouterResponse(
            List<Choice> choices
    ) {
    }

    // Response choice
    private record Choice(
            Message message
    ) {
    }

    // Response message
    private record Message(
            String content
    ) {
    }
}