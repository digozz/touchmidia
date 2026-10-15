import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { WhatsappButton } from "@/components/ui/WhatsappButton";
import { WHATSAPP_MESSAGES } from "@/lib/contact";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-paper">
      <Container className="relative grid gap-12 pt-16 pb-20 md:grid-cols-[1.1fr_1fr] md:gap-10 md:pt-24 md:pb-28 lg:pt-28 lg:pb-32 lg:gap-14">
        {/* ─── Coluna texto ─── */}
        <div className="flex min-w-0 flex-col justify-center">
          <div className="inline-flex w-fit items-center gap-2 border border-ink/15 px-3 py-1.5 rounded-full">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink" />
            <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-2 sm:text-[11px]">
              Locação · Fortaleza / CE
            </span>
          </div>

          <h1 className="mt-6 font-display text-3xl font-bold leading-[1.1] tracking-tight text-ink break-words sm:text-5xl md:text-6xl lg:text-[72px]">
            Totens touch screen pra alugar em Fortaleza{" "}
            <span className="text-ink-3">/</span> Ceará.
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-2">
            Equipamento 43&quot; Android com entrega, instalação e retirada incluídas.
            Atendemos todo o Ceará para feiras, lançamentos, ativações e eventos corporativos.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <WhatsappButton
              message={WHATSAPP_MESSAGES.ctaFinal}
              variant="primary"
              size="lg"
            >
              Pedir orçamento →
            </WhatsappButton>
            <Link
              href="#totem"
              className="inline-flex h-14 items-center gap-2 rounded-full px-6 text-base font-display font-semibold text-ink-2 transition-colors hover:text-ink"
            >
              Ver especificações
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-ink-3">
            <span className="inline-flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-ink-3" />
              Entrega e retirada
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-ink-3" />
              Montagem inclusa
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-ink-3" />
              Suporte durante o evento
            </span>
          </div>
        </div>

        {/* ─── Coluna foto totem ─── */}
        <div className="relative flex min-w-0 items-end justify-center md:justify-end">
          {/* "Chão" visual — gradient sutil atrás do totem pra dar peso */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[70%] rounded-[28px] bg-paper-3"
          />
          <div className="relative z-10 w-full max-w-[560px] px-2 md:max-w-none md:px-0">
            <Image
              src="/totem/totem-43-frontal.png"
              alt="Totem touch screen de 43 polegadas da TOUCH MIDIA — vista frontal"
              width={1000}
              height={1000}
              priority
              className="h-auto w-full object-contain"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
