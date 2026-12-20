import { revalidatePath } from "next/cache";
import { categories } from "./data";

export function revalidateVideoPaths(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/home");
  revalidatePath("/videos");
  revalidatePath("/favorites");
  revalidatePath("/search");
  revalidatePath("/sitemap.xml");
  for (const c of categories) {
    revalidatePath(`/category/${c.slug}`);
  }
  revalidatePath("/category/[slug]", "page");
  if (slug) {
    revalidatePath(`/watch/${slug}`);
  }
}
