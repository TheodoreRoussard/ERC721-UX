import { Suspense } from "react";
import { WrongNetworkView } from "@/components/views/WrongNetworkView";

export const metadata = { title: "Mauvais réseau" };

// useSearchParams (paramètre ?from=) : la vue client doit être sous Suspense.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <WrongNetworkView />
    </Suspense>
  );
}
