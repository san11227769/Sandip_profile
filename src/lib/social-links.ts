import { z } from "zod";

export const SOCIAL_LINKS_KEY = "footerSocialLinks";

export const socialLinkSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().trim().min(1).max(40),
  url: z.string().trim().url().refine((value) => /^https?:\/\//i.test(value)),
  icon: z.enum(["github", "linkedin", "instagram", "facebook", "youtube", "website"]),
});

export const socialLinksSchema = z.array(socialLinkSchema).max(20);

export type SocialLink = z.infer<typeof socialLinkSchema>;

export const defaultSocialLinks: SocialLink[] = [
  {
    id: "github",
    label: "GitHub",
    url: "https://github.com/",
    icon: "github",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    url: "https://linkedin.com/",
    icon: "linkedin",
  },
];

export function socialLinksFromLegacyCopy(entries: { key: string; value: string }[]) {
  const savedCopy = new Map(entries.map(({ key, value }) => [key, value]));
  return socialLinksSchema.parse(
    defaultSocialLinks.map((link) => ({
      ...link,
      label: savedCopy.get(`${link.id}Label`) ?? link.label,
      url: savedCopy.get(`${link.id}Url`) ?? link.url,
    })),
  );
}
