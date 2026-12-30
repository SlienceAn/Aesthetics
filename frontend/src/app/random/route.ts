import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCivilizations } from "@/lib/api";

export async function GET() {
  await connection();
  const civilizations = await getCivilizations();
  const pick = civilizations[Math.floor(Math.random() * civilizations.length)];
  redirect(pick ? `/civilizations/${pick.slug}` : "/");
}
