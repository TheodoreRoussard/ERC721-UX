import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { BaycGalleryView } from "@/components/views/BaycGalleryView";

export const metadata = { title: "Galerie FakeBAYC" };

export default function Page({ params }: PageProps<"/fakeBayc/gallery/[address]">) {
  return (
    <Suspense fallback={<Skeleton className="h-8 w-48" />}>
      {params.then(({ address }) => (
        <BaycGalleryView owner={address} />
      ))}
    </Suspense>
  );
}
