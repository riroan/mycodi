import type { Item } from "@mycodi/engine";
import { Garment } from "./Garment";
import { RemoteImg } from "./RemoteImg";

export function ItemThumb({ item, className = "" }: { item: Item; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-panel ${className}`}>
      <RemoteImg src={item.image} alt={item.name} className="h-full w-full object-cover" fallback={<Garment category={item.category} sub={item.sub} colors={item.colors} className="h-full w-full p-[14%]" />} />
    </div>
  );
}
