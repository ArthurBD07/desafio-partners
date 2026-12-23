import { redirect } from "next/navigation";
// O acesso começa no login: não exigir uma página de apresentação intermediária.
export default function Home() {
  redirect("/entrar");
}
