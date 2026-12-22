import { Container } from "./Container";
import { Logo } from "./Logo";
import { WhatsappButton } from "@/components/ui/WhatsappButton";
import { WHATSAPP_MESSAGES } from "@/lib/contact";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-rule bg-paper">
      <Container className="flex h-16 items-center justify-between">
        <Logo variant="light" />

        <WhatsappButton
          message={WHATSAPP_MESSAGES.generic}
          variant="primary"
          size="sm"
        >
          ORÇAMENTO
        </WhatsappButton>
      </Container>
    </header>
  );
}
