export declare class HTMLParser {
    static toMarkdown(html: string, baseUrl?: string): string;
    static extractMetadata(html: string): Record<string, string>;
    static extractLinks(html: string, baseUrl?: string): Array<{
        text: string;
        url: string;
    }>;
    static extractImages(html: string, baseUrl?: string): Array<{
        alt: string;
        src: string;
    }>;
    static extractMainContent(html: string): string;
}
//# sourceMappingURL=html-parser.d.ts.map