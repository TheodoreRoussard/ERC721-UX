import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { NefturiansOwnedView } from "@/components/views/NefturiansOwnedView";

export const metadata = { title: "Tokens FakeNefturians" };

export default function Page({ params }: PageProps<"/fakeNefturians/[address]">) {
  return (
    <Suspense fallback={<Skeleton className="h-8 w-48" />}>
      {params.then(({ address }) => (
        <NefturiansOwnedView owner={address} />
      ))}
    </Suspense>
  );
}
