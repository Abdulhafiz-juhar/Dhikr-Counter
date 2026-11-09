import { DhikrCard } from "@/components/DhikrCard";
import type { ReactNode } from "react";
import { useDhikr } from "../hook/useDhikr";

export function DhikrContent(): ReactNode {
  const { dhikrs, isLoading, isError, error } = useDhikr();

  if (isLoading) return <div>Loading your Dhikrs....</div>;
  if (isError) return <div>{error?.message}</div>;
  return (
    <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] justify-items-center overflow-y-auto p-2 thin-scrollbar">
      {dhikrs?.map(({ title, target, value, id }) => {
        return (
          <DhikrCard title={title} target={target} value={value} key={id} />
        );
      })}
    </div>
  );
}

{
  /* <DhikrCard />
      <DhikrCard />
      <DhikrCard />
      <DhikrCard />
      <DhikrCard />
      <DhikrCard /> */
}
