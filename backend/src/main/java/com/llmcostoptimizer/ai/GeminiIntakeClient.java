package com.llmcostoptimizer.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.llmcostoptimizer.exception.AIIntakeException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Component
public class GeminiIntakeClient {

    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(6);

    // Increased from 12 to 45 seconds
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(45);

    private static final String SYSTEM_PROMPT = """
            You are a structured workload parser for LLM Cost Optimizer.
            Extract the user's CURRENT AI workloads from plain English into strict JSON.

            Rules:
            1. Never calculate costs or recommend cheaper models. Only extract current usage.

            2. Map model names to supported identifiers:
               - openai: gpt-5, gpt-4o, gpt-5-mini, gpt-5-nano
               - anthropic: claude-opus-5.5, claude-sonnet-5.5, claude-haiku-5.5
               - google: gemini-2.5-pro, gemini-2.5-flash, gemini-2.5-flash-lite
               - mistral: mistral-large-3, mistral-small-4, ministral-8b
               - deepseek: deepseek-v4-pro, deepseek-flash
               - groq: llama-3.3-70b-versatile, gpt-oss-120b, llama-3.1-8b-instant

            3. Use taskType enum:
               CHAT, CLASSIFICATION, SUMMARIZATION,
               CODE_GENERATION, RAG_QA, AGENTIC.

            4. Use qualityRequirement enum:
               FRONTIER, GOOD_ENOUGH, CHEAPEST.

            5. When token counts, prefix %, batch %, or quality
               are omitted, infer realistic defaults and list
               those exact field names inside inferredFields,
               plus a one-sentence inferenceNote.

            Return ONLY JSON matching:

            {
              "workloads": [
                {
                  "name": "string",
                  "provider": "openai|anthropic|google|mistral|deepseek|groq",
                  "modelId": "string",
                  "requestsPerMonth": 40000,
                  "avgInputTokens": 2000,
                  "avgOutputTokens": 500,
                  "taskType": "CHAT",
                  "qualityRequirement": "GOOD_ENOUGH",
                  "repeatedPrefixPct": 60,
                  "batchEligiblePct": 0,
                  "inferredFields": ["avgInputTokens", "avgOutputTokens"],
                  "inferenceNote": "Estimated typical support chat token footprint."
                }
              ]
            }
            """;

    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String modelName;
    private final HttpClient httpClient;

    public GeminiIntakeClient(
            ObjectMapper objectMapper,
            @Value("${GEMINI_API_KEY:}") String apiKey,
            @Value("${GEMINI_MODEL:gemini-3.5-flash-lite}") String modelName
    ) {
        this.objectMapper = objectMapper;
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.modelName = modelName;

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(CONNECT_TIMEOUT)
                .build();
    }

    public String extractWorkloadsJson(String userDescription) {

        if (apiKey.isEmpty()) {
            throw new AIIntakeException(
                    "GEMINI_API_KEY is not configured. Please use manual workload input.",
                    HttpStatus.SERVICE_UNAVAILABLE
            );
        }

        String endpoint =
                "https://generativelanguage.googleapis.com/v1beta/models/"
                        + modelName + ":generateContent";

        Map<String, Object> body = Map.of(
                "systemInstruction", Map.of(
                        "parts", List.of(
                                Map.of("text", SYSTEM_PROMPT)
                        )
                ),
                "contents", List.of(
                        Map.of(
                                "role", "user",
                                "parts", List.of(
                                        Map.of("text", userDescription)
                                )
                        )
                ),
                "generationConfig", Map.of(
                        "temperature", 0.1,
                        "responseMimeType", "application/json"
                )
        );

        try {

            String requestJson =
                    objectMapper.writeValueAsString(body);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .timeout(REQUEST_TIMEOUT)
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", apiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() == 429) {
                throw new AIIntakeException(
                        "Gemini API rate limit reached. Please try again later or use manual input.",
                        HttpStatus.TOO_MANY_REQUESTS
                );
            }

            if (response.statusCode() < 200 ||
                    response.statusCode() >= 300) {

                throw new AIIntakeException(
                        "Gemini API returned status "
                                + response.statusCode()
                                + ". Please use manual input.",
                        HttpStatus.BAD_GATEWAY
                );
            }

            JsonNode root = objectMapper.readTree(response.body());

            JsonNode textNode = root.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");

            if (textNode.isMissingNode() ||
                    textNode.asText().isBlank()) {

                throw new AIIntakeException(
                        "Gemini returned an empty response. Please use manual input.",
                        HttpStatus.UNPROCESSABLE_ENTITY
                );
            }

            return textNode.asText();

        } catch (HttpTimeoutException ex) {

            throw new AIIntakeException(
                    "Gemini AI request timed out after 45 seconds. Please try again.",
                    HttpStatus.GATEWAY_TIMEOUT
            );

        } catch (InterruptedException ex) {

            Thread.currentThread().interrupt();

            throw new AIIntakeException(
                    "Gemini AI request was interrupted. Please try again.",
                    HttpStatus.SERVICE_UNAVAILABLE
            );

        } catch (IOException ex) {

            throw new AIIntakeException(
                    "Failed to communicate with Gemini API. Please try again.",
                    HttpStatus.BAD_GATEWAY
            );
        }
    }
}
