export class HTMLParser {
    static toMarkdown(html, baseUrl) {
        // Simple HTML to Markdown converter
        let markdown = html;
        // Remove scripts and styles
        markdown = markdown.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
        markdown = markdown.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "");
        // Convert headers
        markdown = markdown.replace(/<h1[^>]*>(.*?)<\/h1>/gi, "# $1\n\n");
        markdown = markdown.replace(/<h2[^>]*>(.*?)<\/h2>/gi, "## $1\n\n");
        markdown = markdown.replace(/<h3[^>]*>(.*?)<\/h3>/gi, "### $1\n\n");
        markdown = markdown.replace(/<h4[^>]*>(.*?)<\/h4>/gi, "#### $1\n\n");
        markdown = markdown.replace(/<h5[^>]*>(.*?)<\/h5>/gi, "##### $1\n\n");
        markdown = markdown.replace(/<h6[^>]*>(.*?)<\/h6>/gi, "###### $1\n\n");
        // Convert links
        if (baseUrl) {
            markdown = markdown.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, (match, href, text) => {
                try {
                    const absoluteUrl = new URL(href, baseUrl).href;
                    return `[${text}](${absoluteUrl})`;
                }
                catch {
                    return `[${text}](${href})`;
                }
            });
        }
        else {
            markdown = markdown.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, "[$2]($1)");
        }
        // Convert images
        if (baseUrl) {
            markdown = markdown.replace(/<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*\/?>/gi, (match, src, alt) => {
                try {
                    const absoluteUrl = new URL(src, baseUrl).href;
                    return `![${alt}](${absoluteUrl})`;
                }
                catch {
                    return `![${alt}](${src})`;
                }
            });
        }
        else {
            markdown = markdown.replace(/<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*\/?>/gi, "![$2]($1)");
        }
        // Convert emphasis
        markdown = markdown.replace(/<(strong|b)[^>]*>(.*?)<\/(strong|b)>/gi, "**$2**");
        markdown = markdown.replace(/<(em|i)[^>]*>(.*?)<\/(em|i)>/gi, "*$2*");
        markdown = markdown.replace(/<code[^>]*>(.*?)<\/code>/gi, "`$1`");
        // Convert lists
        markdown = markdown.replace(/<li[^>]*>(.*?)<\/li>/gi, "- $1\n");
        markdown = markdown.replace(/<\/?[ou]l[^>]*>/gi, "\n");
        // Convert paragraphs and divs
        markdown = markdown.replace(/<p[^>]*>(.*?)<\/p>/gi, "$1\n\n");
        markdown = markdown.replace(/<div[^>]*>(.*?)<\/div>/gi, "$1\n");
        markdown = markdown.replace(/<br\s*\/?>/gi, "\n");
        // Remove remaining HTML tags
        markdown = markdown.replace(/<[^>]+>/g, "");
        // Decode HTML entities
        markdown = markdown.replace(/&nbsp;/g, " ");
        markdown = markdown.replace(/&amp;/g, "&");
        markdown = markdown.replace(/&lt;/g, "<");
        markdown = markdown.replace(/&gt;/g, ">");
        markdown = markdown.replace(/&quot;/g, '"');
        // Clean up extra whitespace
        markdown = markdown.replace(/\n{3,}/g, "\n\n");
        markdown = markdown.trim();
        return markdown;
    }
    static extractMetadata(html) {
        const metadata = {};
        // Extract title
        const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
        if (titleMatch) {
            metadata.title = titleMatch[1].trim();
        }
        // Extract meta tags
        const metaRegex = /<meta\s+(?:name|property)=["']([^"']+)["']\s+content=["']([^"']+)["']/gi;
        let match;
        while ((match = metaRegex.exec(html)) !== null) {
            metadata[match[1]] = match[2];
        }
        return metadata;
    }
    static extractLinks(html, baseUrl) {
        const links = [];
        const linkRegex = /<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi;
        let match;
        while ((match = linkRegex.exec(html)) !== null) {
            const href = match[1];
            const text = match[2].replace(/<[^>]+>/g, "").trim();
            if (href && text && !href.startsWith("#") && !href.startsWith("javascript:")) {
                try {
                    const absoluteUrl = baseUrl ? new URL(href, baseUrl).href : href;
                    links.push({ text, url: absoluteUrl });
                }
                catch {
                    // Skip invalid URLs
                }
            }
        }
        return links;
    }
    static extractImages(html, baseUrl) {
        const images = [];
        const imgRegex = /<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*\/?>/gi;
        let match;
        while ((match = imgRegex.exec(html)) !== null) {
            const src = match[1];
            const alt = match[2] || "";
            if (src) {
                try {
                    const absoluteUrl = baseUrl ? new URL(src, baseUrl).href : src;
                    images.push({ alt, src: absoluteUrl });
                }
                catch {
                    // Skip invalid URLs
                }
            }
        }
        return images;
    }
    static extractMainContent(html) {
        // Remove head, scripts, styles
        let content = html.replace(/<head[^>]*>[\s\S]*?<\/head>/gi, "");
        content = content.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");
        content = content.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "");
        content = content.replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, "");
        content = content.replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, "");
        content = content.replace(/<header[^>]*>[\s\S]*?<\/header>/gi, "");
        content = content.replace(/<aside[^>]*>[\s\S]*?<\/aside>/gi, "");
        // Try to find main content areas
        const mainMatch = content.match(/<(main|article|section)[^>]*>([\s\S]*?)<\/(main|article|section)>/i);
        if (mainMatch) {
            content = mainMatch[2];
        }
        return content;
    }
}
//# sourceMappingURL=html-parser.js.map