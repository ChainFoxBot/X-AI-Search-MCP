import { z } from "zod";
export declare const WebSearchInputSchema: z.ZodObject<{
    query: z.ZodString;
    allowed_domains: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    excluded_domains: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    include_x_search: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    return_format: z.ZodDefault<z.ZodOptional<z.ZodEnum<["markdown", "json"]>>>;
    temperature: z.ZodOptional<z.ZodNumber>;
    max_output_tokens: z.ZodOptional<z.ZodNumber>;
    x_from_date: z.ZodOptional<z.ZodString>;
    x_to_date: z.ZodOptional<z.ZodString>;
    x_allowed_handles: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    x_excluded_handles: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    web_image_understanding: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    x_image_understanding: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    x_video_understanding: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    query: string;
    include_x_search: boolean;
    return_format: "markdown" | "json";
    web_image_understanding: boolean;
    x_image_understanding: boolean;
    x_video_understanding: boolean;
    allowed_domains?: string[] | undefined;
    excluded_domains?: string[] | undefined;
    temperature?: number | undefined;
    max_output_tokens?: number | undefined;
    x_from_date?: string | undefined;
    x_to_date?: string | undefined;
    x_allowed_handles?: string[] | undefined;
    x_excluded_handles?: string[] | undefined;
}, {
    query: string;
    allowed_domains?: string[] | undefined;
    excluded_domains?: string[] | undefined;
    include_x_search?: boolean | undefined;
    return_format?: "markdown" | "json" | undefined;
    temperature?: number | undefined;
    max_output_tokens?: number | undefined;
    x_from_date?: string | undefined;
    x_to_date?: string | undefined;
    x_allowed_handles?: string[] | undefined;
    x_excluded_handles?: string[] | undefined;
    web_image_understanding?: boolean | undefined;
    x_image_understanding?: boolean | undefined;
    x_video_understanding?: boolean | undefined;
}>;
export declare const WebFetchInputSchema: z.ZodObject<{
    url: z.ZodString;
    format: z.ZodDefault<z.ZodOptional<z.ZodEnum<["markdown", "json", "text"]>>>;
    structured: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    force_vision: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    timeout: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    url: string;
    format: "markdown" | "json" | "text";
    structured: boolean;
    force_vision: boolean;
    timeout: number;
}, {
    url: string;
    format?: "markdown" | "json" | "text" | undefined;
    structured?: boolean | undefined;
    force_vision?: boolean | undefined;
    timeout?: number | undefined;
}>;
export type WebSearchInput = z.infer<typeof WebSearchInputSchema>;
export type WebFetchInput = z.infer<typeof WebFetchInputSchema>;
export type Citation = {
    url: string;
    title?: string;
};
export type WebSearchOutput = {
    text: string;
    citations: Citation[];
    query: string;
    search_calls: number;
    model?: string;
    usage?: {
        input_tokens: number;
        output_tokens: number;
        total_tokens: number;
    };
};
//# sourceMappingURL=index.d.ts.map