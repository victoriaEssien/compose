import { PageHeader } from "@/components/page-header";
import { requireUserId } from "@/server/auth";
import { loadSlideTheme } from "@/server/brand";
import { TemplateGallery } from "./gallery";

export const metadata = { title: "Templates" };

export default async function Page() {
  const userId = await requireUserId();
  const theme = await loadSlideTheme(userId);
  return (
    <div>
      <PageHeader title="Templates" />
      <TemplateGallery theme={theme} />
    </div>
  );
}
