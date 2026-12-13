import { describe, expect, it } from "vitest";

import { MOCK_MODEL_CATALOG } from "@/entities/model/api/mocks/catalog";

import {
  AUTO_MODEL_ID,
  DEFAULT_GENERATION_PARAMS,
  DEFAULT_MODEL_CONFIG,
  describeAnswerModel,
  filterModelCatalog,
  isGenerationParamsDirty,
  resolveEffectiveModelConfig,
} from "./constants";
import type { ChatModelOverride, ModelConfigState } from "./types";

describe("entities/model", () => {
  it("tracks dirty generation params against defaults", () => {
    expect(isGenerationParamsDirty({ ...DEFAULT_GENERATION_PARAMS })).toBe(
      false
    );
    expect(
      isGenerationParamsDirty({
        ...DEFAULT_GENERATION_PARAMS,
        temperature: 0.7,
      })
    ).toBe(true);
    expect(
      isGenerationParamsDirty({
        ...DEFAULT_GENERATION_PARAMS,
        maxTokens: 8192,
      })
    ).toBe(true);
  });

  it("resolves agent model config vs chat override", () => {
    const agentConfig: ModelConfigState = {
      ...DEFAULT_MODEL_CONFIG,
      auto: false,
      modelId: "opus-5.5",
      depth: "high",
    };
    const inherit: ChatModelOverride = { source: "agent" };
    expect(resolveEffectiveModelConfig(agentConfig, inherit)).toEqual(
      agentConfig
    );

    const chatConfig: ModelConfigState = {
      ...DEFAULT_MODEL_CONFIG,
      auto: false,
      modelId: "haiku-5.5",
      depth: "low",
    };
    const override: ChatModelOverride = { source: "chat", config: chatConfig };
    expect(resolveEffectiveModelConfig(agentConfig, override)).toEqual(
      chatConfig
    );
  });

  it("filters model catalog by query and tag category", () => {
    const sonnet = filterModelCatalog(MOCK_MODEL_CATALOG, "sonnet", "all");
    expect(sonnet.map((m) => m.id)).toEqual(["sonnet-5.5"]);

    const reasonOnly = filterModelCatalog(MOCK_MODEL_CATALOG, "", "reason");
    expect(reasonOnly.every((m) => m.tag?.tone === "reason")).toBe(true);
    expect(reasonOnly.length).toBeGreaterThanOrEqual(2);

    const fastOpenAi = filterModelCatalog(MOCK_MODEL_CATALOG, "openai", "fast");
    expect(fastOpenAi.map((m) => m.id)).toEqual(["gpt-5-mini"]);
  });

  it("formats answer model label for Auto and explicit choices", () => {
    const sonnet = MOCK_MODEL_CATALOG[1];
    expect(sonnet).toBeDefined();
    if (!sonnet) return;
    expect(describeAnswerModel(AUTO_MODEL_ID, sonnet)).toBe(
      "Auto → Sonnet 5.5"
    );
    expect(describeAnswerModel(AUTO_MODEL_ID, sonnet, { full: true })).toBe(
      "Auto → Claude Sonnet 5.5"
    );
    expect(describeAnswerModel("sonnet-5.5", sonnet)).toBe("Sonnet 5.5");
  });
});
