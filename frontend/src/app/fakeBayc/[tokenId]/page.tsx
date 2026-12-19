import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { BaycTokenView } from "@/components/views/BaycTokenView";

export const metadata = { title: "Token FakeBAYC" };

// cacheComponents : params est une donnée d'exécution, lue sous Suspense.
export default function Page({ params }: PageProps<"/fakeBayc/[tokenId]">) {
  return (
    <Suspense fallback={<Skeleton className="h-8 w-48" />}>
      {params.then(({ tokenId }) => (
        <BaycTokenView tokenId={tokenId} />
      ))}
    </Suspense>
  );
}
