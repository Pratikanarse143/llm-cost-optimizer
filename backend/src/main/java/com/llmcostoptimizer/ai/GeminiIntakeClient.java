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

    private static final Duration CONNECT_TIMEOUT =
            Duration.ofSeconds(6);

    private static final Duration REQUEST_TIMEOUT =
            Duration.ofSeconds(45);

    private static final int MAX_ATTEMPTS = 3;

    private static final String SYSTEM_PROMPT = """
            You are a structured workload parser for LLM Cost Optimizer.
            Extract the user's CURRENT AI workloads from plain English.

            Rules:
            1. Never calculate costs or recommend cheaper models.
            2. Extract only current AI usage.
            3. Map models to supported identifiers:

               - openai: gpt-5, gpt-4o, gpt-5-mini, gpt-5-nano
               - anthropic: claude-opus-5.5, claude-sonnet-5.5, claude-haiku-5.5
               - google: gemini-2.5-pro, gemini-2.5-flash, gemini-2.5-flash-lite
               - mistral: mistral-large-3, mistral-small-4, ministral-8b
               - deepseek: deepseek-v4-pro, deepseek-flash
               - groq: llama-3.3-70b-versatile, gpt-oss-120b, llama-3.1-8b-instant

            4. taskType must be one of:
               CHAT, CLASSIFICATION, SUMMARIZATION,
               CODE_GENERATION, RAG_QA, AGENTIC.

            5. qualityRequirement must be one of:
               FRONTIER, GOOD_ENOUGH, CHEAPEST.

            6. When token counts, prefix percentage, batch percentage,
               or quality are omitted, infer realistic defaults.

            7. Add all inferred field names to inferredFields.
               Include a one-sentence inferenceNote.

            Return ONLY valid JSON matching this structure:

            {
              "workloads": [
                {
                  "name": "string",
                  "provider": "openai",
                  "modelId": "gpt-4o",
                  "requestsPerMonth": 40000,
                  "avgInputTokens": 2000,
                  "avgOutputTokens": 500,
                  "taskType": "CHAT",
                  "qualityRequirement": "GOOD_ENOUGH",
                  "repeatedPrefixPct": 60,
                  "batchEligiblePct": 0,
                  "inferredFields": [
                    "avgInputTokens",
                    "avgOutputTokens"
                  ],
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

        this.apiKey = apiKey != null
                ? apiKey.trim()
                : "";

        this.modelName = modelName.trim();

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
                        + modelName
                        + ":generateContent";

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
                    .POST(
                            HttpRequest.BodyPublishers.ofString(requestJson)
                    )
                    .build();

            HttpResponse<String> response = null;

            // Automatic retry mechanism
            for (int attempt = 1;
                 attempt <= MAX_ATTEMPTS;
                 attempt++) {

                System.out.println(
                        "Gemini API request attempt: "
                                + attempt + "/" + MAX_ATTEMPTS
                );

                response = httpClient.send(
                        request,
                        HttpResponse.BodyHandlers.ofString()
                );

                int status = response.statusCode();

                // Retry temporary server errors and rate limits
                if ((status == 429 || status >= 500)
                        && attempt < MAX_ATTEMPTS) {

                    long delay =
                            (long) Math.pow(2, attempt - 1) * 1000;

                    System.out.println(
                            "Gemini returned status "
                                    + status
                                    + ". Retrying after "
                                    + delay + " ms."
                    );

                    Thread.sleep(delay);

                    continue;
                }

                // Success or final attempt
                break;
            }

            if (response == null) {

                throw new AIIntakeException(
                        "Gemini did not return a response.",
                        HttpStatus.BAD_GATEWAY
                );
            }

            int status = response.statusCode();

            // Final rate limit failure
            if (status == 429) {

                throw new AIIntakeException(
                        "Gemini API rate limit reached after 3 attempts. Please try again later.",
                        HttpStatus.TOO_MANY_REQUESTS
                );
            }

            // Final server failure
            if (status >= 500) {

                throw new AIIntakeException(
                        "Gemini service is temporarily unavailable after 3 attempts. Please try again.",
                        HttpStatus.BAD_GATEWAY
                );
            }

            // Other API errors
            if (status < 200 || status >= 300) {

                throw new AIIntakeException(
                        "Gemini API returned status "
                                + status
                                + ". Please check your API configuration.",
                        HttpStatus.BAD_GATEWAY
                );
            }

            // Parse Gemini response
            JsonNode root =
                    objectMapper.readTree(response.body());

            JsonNode textNode = root.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");

            if (textNode.isMissingNode()
                    || textNode.asText().isBlank()) {

                throw new AIIntakeException(
                        "Gemini returned an empty response. Please use manual input.",
                        HttpStatus.UNPROCESSABLE_ENTITY
                );
            }

            System.out.println(
                    "Gemini workload extraction successful."
            );

            return textNode.asText();

        } catch (HttpTimeoutException ex) {

            throw new AIIntakeException(
                    "Gemini API request timed out. Please try again.",
                    HttpStatus.GATEWAY_TIMEOUT
            );

        } catch (InterruptedException ex) {

            Thread.currentThread().interrupt();

            throw new AIIntakeException(
                    "Gemini API request was interrupted.",
                    HttpStatus.SERVICE_UNAVAILABLE
            );

        } catch (IOException ex) {

            throw new AIIntakeException(
                    "Failed to communicate with Gemini API.",
                    HttpStatus.BAD_GATEWAY
            );
        }
    }
}
