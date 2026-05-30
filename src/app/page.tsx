import { ShipRoomBoard } from "@/components/board/ShipRoomBoard";
import { ShipRoomProvider } from "@/lib/shiproom-store";

export default function Home() {
  return (
    <ShipRoomProvider>
      <ShipRoomBoard />
    </ShipRoomProvider>
  );
}
