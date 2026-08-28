import { redirect } from "next/navigation";
import { getUan } from "@/lib/session";
import { loadMember } from "@/mock/store";
import { SignedInBar } from "@/components/SignedInBar";

/** Every page past login needs an open khata — and shows whose khata it is. */
export default async function JourneyLayout({ children }: LayoutProps<"/">) {
  const uan = await getUan();
  if (!uan) redirect("/login");
  const member = await loadMember(uan);
  return (
    <>
      {member ? <SignedInBar name={member.name} uanMasked={`••••${uan.slice(-4)}`} /> : null}
      {children}
    </>
  );
}
