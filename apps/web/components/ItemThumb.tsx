import type { Item } from "@mycodi/engine";
import { Garment } from "./Garment";

export function ItemThumb({ item, className = "" }: { item: Item; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-panel ${className}`}>
      {item.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
      ) : (
        <Garment category={item.category} sub={item.sub} colors={item.colors} className="h-full w-full p-[14%]" />
      )}
    </div>
  );
}
