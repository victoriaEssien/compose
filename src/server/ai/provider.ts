/** The seam that lets tests swap canned responses in for the real model. */
import "server-only";

export type JsonRequest = {
  /** Names the schema for the model and for error messages. */
  name: string;
  system: string;
  user: string;
  jsonSchema: Record<string, unknown>;
  /** Pictures the model looks at, by public URL, each introduced by its label. */
  images?: { label: string; url: string }[];
};

export interface AiProvider {
  /** Returns the model's raw JSON text. Validation happens in generateStructured. */
  generateJson(request: JsonRequest): Promise<string>;
}
