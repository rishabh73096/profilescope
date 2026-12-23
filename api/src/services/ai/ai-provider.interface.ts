export interface AiProvider {
  readonly name: string;
  readonly model: string;
  generateStructuredJson(
    systemPrompt: string,
    userPrompt: string,
  ): Promise<string>;
}
