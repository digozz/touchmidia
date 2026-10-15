import Link from "next/link";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { CONTACT_EMAIL } from "@/lib/contact";

const sections = [
  {
    title: "Locação",
    links: [
      { label: "Como funciona", href: "/como-funciona" },
      { label: "Pedir orçamento", href: "https://wa.me/5585989761076" },
      { label: `E-mail: ${CONTACT_EMAIL}`, href: `mailto:${CONTACT_EMAIL}` },
    ],
  },
  {
    title: "Diferencial",
    links: [
      { label: "Catálogo de jogos", href: "/jogos" },
      { label: "Ver todos", href: "/jogos" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Política de privacidade", href: "/politica-de-privacidade" },
      { label: "Termos de uso", href: "/termos-de-uso" },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-rule bg-paper-2 text-ink-2">
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo variant="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-3">
              Locação de totens touch screen em Fortaleza. Entrega, instalação e retirada incluídas.
            </p>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-ink">
                {section.title}
              </h3>
              <ul className="mt-4 space-y-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-3 transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-rule pt-8 text-xs text-ink-3 md:flex-row md:items-center md:justify-between">
          <p>
            Peek Print Serviços de Fotografia e Impressão Ltda · CNPJ 42.662.663/0001-11 · Fortaleza/CE · {year}
          </p>
          <p>Todos os direitos reservados.</p>
        </div>
      </Container>
    </footer>
  );
}
