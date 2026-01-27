import { XMLParser } from 'fast-xml-parser';

const VOGUE_RSS_URL = 'https://www.vogue.com/feed/rss';

export const getVogueTrends = async () => {
    try {
        const response = await fetch(VOGUE_RSS_URL);
        const xmlData = await response.text();

        const parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "@_"
        });

        const result = parser.parse(xmlData);
        const items = result.rss.channel.item;

        return items.map((item, index) => {
            // Robust ID generation
            let id = `vogue-${index}-${Date.now()}`; // Default unique ID

            if (item.guid) {
                if (typeof item.guid === 'string') {
                    id = item.guid;
                } else if (typeof item.guid === 'object' && item.guid['#text']) {
                    id = item.guid['#text'];
                }
            } else if (item.link) {
                if (typeof item.link === 'string') {
                    id = item.link;
                }
            }

            // Ensure ID is a string and not [object Object]
            if (typeof id !== 'string' || id === '[object Object]') {
                id = `vogue-fallback-${index}-${Math.random().toString(36).substr(2, 9)}`;
            }

            // Handle title which might be an object
            let title = 'Fashion News';
            if (item.title) {
                if (typeof item.title === 'string') {
                    title = item.title;
                } else if (typeof item.title === 'object' && item.title['#text']) {
                    title = item.title['#text'];
                }
            }

            // Handle link
            let link = 'https://www.vogue.com';
            if (item.link) {
                if (typeof item.link === 'string') {
                    link = item.link;
                } else if (typeof item.link === 'object' && item.link['#text']) {
                    link = item.link['#text'];
                }
            }

            // Extract image from various possible sources
            let imageUrl = 'https://assets.vogue.com/photos/593ef4c38ba2821cd42836c8/16:9/w_1280,c_limit/00-promo-image-vogue-logo.jpg';

            if (item['media:content'] && item['media:content']['@_url']) {
                imageUrl = item['media:content']['@_url'];
            } else if (item['media:thumbnail'] && item['media:thumbnail']['@_url']) {
                imageUrl = item['media:thumbnail']['@_url'];
            } else {
                const contentImage = extractImageFromContent(item.description || item['content:encoded']);
                if (contentImage) imageUrl = contentImage;
            }

            return {
                id: id,
                title: title,
                link: link,
                pubDate: item.pubDate,
                content: item.description || item['content:encoded'],
                imageUrl: imageUrl
            };
        });
    } catch (error) {
        console.error('Error fetching Vogue RSS:', error);
        return [];
    }
};

const extractImageFromContent = (content) => {
    if (!content) return null;
    // Try to find image in src attribute
    const imgMatch = content.match(/src="([^"]+)"/);
    if (imgMatch) return imgMatch[1];

    // Fallback for media:content if available in parsed object (handled differently in XML parser)
    return null;
};
