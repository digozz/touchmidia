import Link from "next/link";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { WhatsappButton } from "@/components/ui/WhatsappButton";
import { WHATSAPP_MESSAGES } from "@/lib/contact";

const navItems = [
  { label: "Totem", href: "/#totem" },
  { label: "Como Funciona", href: "/#como-funciona" },
  { label: "Jogos", href: "/#jogos" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-rule bg-paper">
      <Container className="flex h-16 items-center justify-between">
        <Logo variant="light" />

        <nav aria-label="Navegação principal" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm font-medium text-ink-2 transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <WhatsappButton
          message={WHATSAPP_MESSAGES.generic}
          variant="primary"
          size="sm"
          className="hidden sm:inline-flex"
        >
          Pedir orçamento
        </WhatsappButton>
      </Container>
    </header>
  );
}
