import { FullPageLoader } from "@/components/ui/fitwear-loader";

export default function RootLoading() {
  return (
    <FullPageLoader
      label="Preparing FitWear"
      sublabel="Loading your collection..."
    />
  );
}
