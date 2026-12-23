import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { requireUserId } from "@/server/auth";
import { listAssets } from "@/server/assets";
import { AssetList } from "./asset-list";
import { AssetUploader } from "./asset-uploader";

export const metadata = { title: "Assets" };

export default async function Page() {
  const userId = await requireUserId();
  const assets = await listAssets(userId);

  return (
    <>
      <PageHeader title="Assets" />

      <div className="mt-8">
        <AssetUploader />
      </div>

      <div className="mt-8">
        {assets.length ? <AssetList assets={assets} /> : <EmptyState title="No assets yet" />}
      </div>
    </>
  );
}
