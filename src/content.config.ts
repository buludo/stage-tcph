import { glob } from "astro/loaders";
import { defineCollection, reference, z } from "astro:content";

// Dates such as "Jun 3 2026" have no time zone, so JavaScript reads them as local
// midnight. Dates are displayed in UTC, which showed the day before in Taiwan.
const parseDate = (val: string | Date) => {
	const date = new Date(val);
	const hasTimeZone =
		typeof val !== "string" || /^\d{4}-\d{2}-\d{2}$|Z$|[+-]\d{2}:?\d{2}$|GMT|UTC/.test(val);
	return hasTimeZone ? date : new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
};

// Type-check frontmatter using a schema
const blogCollection = defineCollection({
	loader: glob({ pattern: "**/[^_]*{md,mdx}", base: "./src/data/blog" }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// reference the authors collection https://docs.astro.build/en/guides/content-collections/#defining-collection-references
			authors: z.array(reference("authors")),
			// Transform string to Date object
			pubDate: z.string().or(z.date()).transform(parseDate),
			updatedDate: z
				.string()
				.optional()
				.transform((str) => (str ? parseDate(str) : undefined)),
			heroImage: image(),
			categories: z.array(z.string()),
			// blog posts will be excluded from build if draft is "true"
			draft: z.boolean().optional(),
		}),
});

// authors
const authorsCollection = defineCollection({
	loader: glob({ pattern: "**/[^_]*{md,mdx}", base: "./src/data/authors" }),
	schema: ({ image }) =>
		z.object({
			name: z.string(),
			avatar: image(),
			about: z.string(),
			email: z.string(),
			authorLink: z.string(), // author page link. Could be a personal website, github, twitter, whatever you want
		}),
});

// other pages
const otherPagesCollection = defineCollection({
	loader: glob({ pattern: "**/[^_]*{md,mdx}", base: "./src/data/otherPages" }),
	schema: () =>
		z.object({
			title: z.string(),
			description: z.string(),
			draft: z.boolean().optional(),
		}),
});

export const collections = {
	blog: blogCollection,
	authors: authorsCollection,
	otherPages: otherPagesCollection,
};
